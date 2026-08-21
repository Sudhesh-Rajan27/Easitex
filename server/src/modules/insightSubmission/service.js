import InsightSubmission from "../../models/InsightSubmission.js";
import User from "../../models/User.js";
import KnowledgeArticle from "../knowledge/model.js";
import { publishArticle, archiveArticle, deleteArticle } from "../knowledge/service.js";
import ApiError from "../../utils/ApiError.js";
import { SUBMISSION_STATUS, CONTENT_TYPE_MAPPING } from "../../constants/insightConstants.js";
import { logModerationAction } from "../../services/moderationLogService.js";
import { MODERATION_ACTION, ENTITY_TYPE } from "../../constants/moderationConstants.js";

const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

const toSlug = (title) =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const ensureUniqueSlug = async (base, excludeId = null) => {
  let slug = base;
  let counter = 1;

  for (;;) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await KnowledgeArticle.findOne(query).lean();
    if (!exists) return slug;
    slug = `${base}-${counter}`;
    counter++;
  }
};

const calcReadingTime = (content) => {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
};

/**
 * Contributor submits educational content.
 */
export const createSubmission = async (userId, data) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  // Enforce contributor permission
  if (!user.canContribute && user.role !== "ADMIN") {
    throw new ApiError(403, "Contributor access is required to submit EasiTex Insights content.");
  }

  const isAdmin = user.role === "ADMIN";
  const initialStatus = isAdmin ? SUBMISSION_STATUS.APPROVED : SUBMISSION_STATUS.PENDING_REVIEW;

  const submission = await InsightSubmission.create({
    author: userId,
    title: data.title,
    content: data.content,
    summary: data.summary,
    contentType: data.contentType,
    category: data.category,
    tags: data.tags || [],
    sources: data.sources,
    status: initialStatus,
    ...(isAdmin ? { reviewedBy: userId, reviewedAt: new Date(), publishedAt: new Date() } : {}),
  });

  if (isAdmin) {
    const mappedType = CONTENT_TYPE_MAPPING[data.contentType] || "EDUCATIONAL_ARTICLE";
    const baseSlug = toSlug(data.title);
    const uniqueSlug = await ensureUniqueSlug(baseSlug);
    const readingTime = calcReadingTime(data.content);

    const article = await KnowledgeArticle.create({
      title: data.title,
      slug: uniqueSlug,
      summary: data.summary,
      content: data.content,
      contentType: mappedType,
      category: data.category,
      tags: data.tags || [],
      authorId: userId,
      sources: data.sources,
      status: "DRAFT",
      readingTime,
      version: 1,
    });

    await publishArticle(article._id);
    submission.articleId = article._id;
    await submission.save();
  }

  await logModerationAction({
    entityType: ENTITY_TYPE.INSIGHT_SUBMISSION,
    entityId: submission._id,
    action: isAdmin ? MODERATION_ACTION.APPROVED : MODERATION_ACTION.SUBMITTED,
    performedBy: userId,
    newStatus: initialStatus,
  });

  return sanitize(submission);
};

/**
 * List own submissions (for contributors).
 */
export const listOwnSubmissions = async (userId, { page = 1, limit = 10, status }) => {
  const filter = { author: userId };
  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const total = await InsightSubmission.countDocuments(filter);

  const submissions = await InsightSubmission.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    submissions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get single submission.
 */
export const getSubmissionById = async (id, currentUser) => {
  const submission = await InsightSubmission.findById(id)
    .populate("author", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email")
    .lean();

  if (!submission) {
    throw new ApiError(404, "Submission not found.");
  }

  const isAuthor = currentUser && submission.author._id.toString() === currentUser.id.toString();
  const isAdmin = currentUser && currentUser.role === "ADMIN";

  if (!isAuthor && !isAdmin) {
    throw new ApiError(403, "You do not have permission to view this submission.");
  }

  return submission;
};

/**
 * Update own submission (allowed only for draft/pending/rejected items).
 */
export const updateOwnSubmission = async (id, userId, data) => {
  const submission = await InsightSubmission.findById(id);
  if (!submission) {
    throw new ApiError(404, "Submission not found.");
  }

  if (submission.author.toString() !== userId.toString()) {
    throw new ApiError(403, "You do not have permission to edit this submission.");
  }

  if (submission.status === SUBMISSION_STATUS.APPROVED) {
    throw new ApiError(400, "Approved submissions cannot be modified.");
  }

  // Update fields
  if (data.title !== undefined) submission.title = data.title;
  if (data.content !== undefined) submission.content = data.content;
  if (data.summary !== undefined) submission.summary = data.summary;
  if (data.contentType !== undefined) submission.contentType = data.contentType;
  if (data.category !== undefined) submission.category = data.category;
  if (data.tags !== undefined) submission.tags = data.tags;
  if (data.sources !== undefined) submission.sources = data.sources;

  // Reset status to PENDING_REVIEW on update
  submission.status = SUBMISSION_STATUS.PENDING_REVIEW;

  await submission.save();
  return sanitize(submission);
};

// ─────────────────────────────────────────────────
//  ADMIN OPERATIONS
// ─────────────────────────────────────────────────

/**
 * Admin: List all submissions with query filters.
 */
export const listAllSubmissions = async ({ page = 1, limit = 20, status, contentType, author, search }) => {
  const filter = {};
  if (status) filter.status = status;
  if (contentType) filter.contentType = contentType;
  if (author) filter.author = author;

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { summary: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;
  const total = await InsightSubmission.countDocuments(filter);

  const submissions = await InsightSubmission.find(filter)
    .populate("author", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    submissions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Admin: Approve submission, create published article, sync RAG.
 */
export const approveSubmission = async (id, adminUserId, notes) => {
  const submission = await InsightSubmission.findById(id);
  if (!submission) {
    throw new ApiError(404, "Submission not found.");
  }

  if (submission.status === SUBMISSION_STATUS.APPROVED) {
    throw new ApiError(400, "Submission is already approved.");
  }

  const previousStatus = submission.status;

  // 1. Create/Update KnowledgeArticle
  const mappedType = CONTENT_TYPE_MAPPING[submission.contentType];
  const baseSlug = toSlug(submission.title);
  const uniqueSlug = await ensureUniqueSlug(baseSlug);
  const readingTime = calcReadingTime(submission.content);

  const article = await KnowledgeArticle.create({
    title: submission.title,
    slug: uniqueSlug,
    summary: submission.summary,
    content: submission.content,
    contentType: mappedType,
    category: submission.category,
    tags: submission.tags || [],
    authorId: submission.author,
    sources: submission.sources,
    status: "DRAFT", // publishArticle will transition this to PUBLISHED
    readingTime,
    version: 1,
  });

  // 2. Publish and index in ChromaDB
  await publishArticle(article._id);

  // 3. Update Submission
  submission.status = SUBMISSION_STATUS.APPROVED;
  submission.reviewedBy = adminUserId;
  submission.reviewedAt = new Date();
  submission.publishedAt = new Date();
  submission.articleId = article._id;
  if (notes !== undefined) {
    submission.adminNotes = notes;
  }
  await submission.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.INSIGHT_SUBMISSION,
    entityId: submission._id,
    action: MODERATION_ACTION.APPROVED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: SUBMISSION_STATUS.APPROVED,
    reason: notes,
    metadata: { articleId: article._id },
  });

  const populated = await InsightSubmission.findById(id)
    .populate("author", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email");

  return sanitize(populated);
};

/**
 * Admin: Reject submission.
 */
export const rejectSubmission = async (id, adminUserId, notes) => {
  const submission = await InsightSubmission.findById(id);
  if (!submission) {
    throw new ApiError(404, "Submission not found.");
  }

  if (submission.status === SUBMISSION_STATUS.REJECTED) {
    throw new ApiError(400, "Submission is already rejected.");
  }

  const previousStatus = submission.status;

  submission.status = SUBMISSION_STATUS.REJECTED;
  submission.reviewedBy = adminUserId;
  submission.reviewedAt = new Date();
  if (notes !== undefined) {
    submission.adminNotes = notes;
  }
  await submission.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.INSIGHT_SUBMISSION,
    entityId: submission._id,
    action: MODERATION_ACTION.REJECTED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: SUBMISSION_STATUS.REJECTED,
    reason: notes,
  });

  const populated = await InsightSubmission.findById(id)
    .populate("author", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email");

  return sanitize(populated);
};

/**
 * Admin: Archive submission.
 */
export const archiveSubmission = async (id, adminUserId, notes) => {
  const submission = await InsightSubmission.findById(id);
  if (!submission) {
    throw new ApiError(404, "Submission not found.");
  }

  const previousStatus = submission.status;

  submission.status = SUBMISSION_STATUS.ARCHIVED;
  submission.reviewedBy = adminUserId;
  submission.reviewedAt = new Date();
  if (notes !== undefined) {
    submission.adminNotes = notes;
  }
  await submission.save();

  // If already published as article, archive it as well (removes from ChromaDB)
  if (submission.articleId) {
    await archiveArticle(submission.articleId);
  }

  await logModerationAction({
    entityType: ENTITY_TYPE.INSIGHT_SUBMISSION,
    entityId: submission._id,
    action: MODERATION_ACTION.SUSPENDED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: SUBMISSION_STATUS.ARCHIVED,
    reason: notes,
  });

  const populated = await InsightSubmission.findById(id)
    .populate("author", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email");

  return sanitize(populated);
};

/**
 * Admin: Delete submission.
 */
export const deleteSubmission = async (id, adminUserId) => {
  const submission = await InsightSubmission.findById(id);
  if (!submission) {
    throw new ApiError(404, "Submission not found.");
  }

  // If published as article, delete it as well (removes from ChromaDB)
  if (submission.articleId) {
    await deleteArticle(submission.articleId);
  }

  await logModerationAction({
    entityType: ENTITY_TYPE.INSIGHT_SUBMISSION,
    entityId: id,
    action: MODERATION_ACTION.DELETED,
    performedBy: adminUserId || submission.author,
    previousStatus: submission.status,
    newStatus: "DELETED",
  });

  await InsightSubmission.findByIdAndDelete(id);
};

/**
 * Admin: Verify individual source in submission.
 */
export const verifySource = async (submissionId, sourceIndex, adminUserId) => {
  const submission = await InsightSubmission.findById(submissionId);
  if (!submission) {
    throw new ApiError(404, "Submission not found.");
  }

  if (sourceIndex < 0 || sourceIndex >= submission.sources.length) {
    throw new ApiError(400, "Invalid source index.");
  }

  submission.sources[sourceIndex].verificationStatus = "VERIFIED";
  await submission.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.INSIGHT_SUBMISSION,
    entityId: submission._id,
    action: MODERATION_ACTION.SOURCE_VERIFIED,
    performedBy: adminUserId,
    metadata: { sourceIndex, sourceUrl: submission.sources[sourceIndex].url },
  });

  return sanitize(submission);
};

/**
 * Admin: Reject individual source in submission.
 */
export const rejectSource = async (submissionId, sourceIndex, adminUserId, reason) => {
  const submission = await InsightSubmission.findById(submissionId);
  if (!submission) {
    throw new ApiError(404, "Submission not found.");
  }

  if (sourceIndex < 0 || sourceIndex >= submission.sources.length) {
    throw new ApiError(400, "Invalid source index.");
  }

  submission.sources[sourceIndex].verificationStatus = "REJECTED";
  await submission.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.INSIGHT_SUBMISSION,
    entityId: submission._id,
    action: MODERATION_ACTION.SOURCE_REJECTED,
    performedBy: adminUserId,
    reason,
    metadata: { sourceIndex, sourceUrl: submission.sources[sourceIndex].url },
  });

  return sanitize(submission);
};

/**
 * Admin: Retrigger RAG Indexing for an approved submission's article.
 */
export const retriggerRAGIndex = async (submissionId, adminUserId) => {
  const submission = await InsightSubmission.findById(submissionId);
  if (!submission) {
    throw new ApiError(404, "Submission not found.");
  }

  if (!submission.articleId) {
    throw new ApiError(400, "Submission is not associated with an active article.");
  }

  await publishArticle(submission.articleId);

  await logModerationAction({
    entityType: ENTITY_TYPE.INSIGHT_SUBMISSION,
    entityId: submission._id,
    action: MODERATION_ACTION.INDEXED,
    performedBy: adminUserId,
    metadata: { articleId: submission.articleId },
  });

  return sanitize(submission);
};
