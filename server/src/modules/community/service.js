// ─────────────────────────────────────────────────
//  src/modules/community/service.js
//  Community Forum business logic & database management
// ─────────────────────────────────────────────────

import { Post, Comment } from "./model.js";
import User from "../../models/User.js";
import ApiError from "../../utils/ApiError.js";
import { POST_STATUS, COMMENT_STATUS } from "../../constants/communityConstants.js";
import { logModerationAction } from "../../services/moderationLogService.js";
import { MODERATION_ACTION, ENTITY_TYPE } from "../../constants/moderationConstants.js";

/**
 * Sanitizes Mongoose doc for output.
 */
const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

// Categories that require contributor verification if posting factual sustainability claims
const FACTUAL_CATEGORIES = [
  "COMPLIANCE",
  "REGULATIONS",
  "LCA",
  "DIGITAL_PRODUCT_PASSPORT",
  "TEXTILE_CERTIFICATIONS",
];

// ─────────────────────────────────────────────────
//  POST OPERATIONS
// ─────────────────────────────────────────────────

/**
 * Creates a new community post (defaults to PENDING_REVIEW).
 */
export const createPost = async (userId, data) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  // Check if posting to a factual sustainability category without contributor status
  if (FACTUAL_CATEGORIES.includes(data.category) && !user.canContribute && user.role !== "ADMIN") {
    throw new ApiError(
      403,
      `Contributor credibility verification is required to post under '${data.category}'. You can submit a contributor verification request in your profile.`
    );
  }

  const post = await Post.create({
    author: userId,
    title: data.title,
    content: data.content,
    category: data.category,
    tags: data.tags || [],
    status: POST_STATUS.PENDING_REVIEW,
    isPinned: false,
    commentCount: 0,
    likes: [],
  });

  await logModerationAction({
    entityType: ENTITY_TYPE.COMMUNITY_POST,
    entityId: post._id,
    action: MODERATION_ACTION.SUBMITTED,
    performedBy: userId,
    newStatus: POST_STATUS.PENDING_REVIEW,
  });

  const populated = await Post.findById(post._id).populate(
    "author",
    "fullName email role profileImage"
  );

  return sanitize(populated);
};

/**
 * Returns a paginated list of published community posts.
 */
export const listPosts = async ({ page = 1, limit = 10, search, category, tag }, currentUserId) => {
  const filter = { status: POST_STATUS.PUBLISHED };

  if (category) filter.category = category;
  if (tag) filter.tags = tag;

  if (search) {
    filter.$text = { $search: search };
  }

  const skip = (page - 1) * limit;
  const total = await Post.countDocuments(filter);

  const query = Post.find(filter)
    .populate("author", "fullName email role profileImage")
    .skip(skip)
    .limit(limit);

  if (search) {
    query.sort({ isPinned: -1, score: { $meta: "textScore" }, createdAt: -1 });
  } else {
    query.sort({ isPinned: -1, createdAt: -1 });
  }

  const rawPosts = await query.lean();

  const posts = rawPosts.map((post) => {
    const likeList = post.likes || [];
    const likeCount = likeList.length;
    const isLikedByMe = currentUserId
      ? likeList.some((id) => id.toString() === currentUserId.toString())
      : false;

    return {
      ...post,
      likeCount,
      isLikedByMe,
    };
  });

  return {
    posts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
      hasPreviousPage: page > 1,
    },
  };
};

/**
 * Fetches a single post by ID.
 */
export const getPostById = async (postId, currentUser) => {
  const post = await Post.findById(postId)
    .populate("author", "fullName email role profileImage")
    .lean();

  if (!post) {
    throw new ApiError(404, "Post not found.");
  }

  const isAuthor = currentUser && post.author._id.toString() === currentUser.id.toString();
  const isAdmin = currentUser && currentUser.role === "ADMIN";

  if (post.status !== POST_STATUS.PUBLISHED && !isAuthor && !isAdmin) {
    throw new ApiError(404, "Post not found.");
  }

  const likeList = post.likes || [];
  const likeCount = likeList.length;
  const isLikedByMe = currentUser
    ? likeList.some((id) => id.toString() === currentUser.id.toString())
    : false;

  return {
    ...post,
    likeCount,
    isLikedByMe,
  };
};

/**
 * Updates a post (Owner or Admin).
 */
export const updatePost = async (postId, currentUser, data) => {
  const post = await Post.findById(postId);
  if (!post || post.status === POST_STATUS.DELETED) {
    throw new ApiError(404, "Post not found.");
  }

  const isOwner = post.author.toString() === currentUser.id.toString();
  const isAdmin = currentUser.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You do not have permission to update this post.");
  }

  const updateFields = {};
  if (data.title !== undefined) updateFields.title = data.title;
  if (data.content !== undefined) updateFields.content = data.content;
  if (data.category !== undefined) updateFields.category = data.category;
  if (data.tags !== undefined) updateFields.tags = data.tags;

  // Non-admin updates reset status to PENDING_REVIEW
  if (!isAdmin) {
    updateFields.status = POST_STATUS.PENDING_REVIEW;
  }

  const updated = await Post.findByIdAndUpdate(
    postId,
    { $set: updateFields },
    { returnDocument: "after", runValidators: true }
  ).populate("author", "fullName email role profileImage");

  return sanitize(updated);
};

/**
 * Soft deletes a post (Owner or Admin).
 */
export const deletePost = async (postId, currentUser) => {
  const post = await Post.findById(postId);
  if (!post || post.status === POST_STATUS.DELETED) {
    throw new ApiError(404, "Post not found.");
  }

  const isOwner = post.author.toString() === currentUser.id.toString();
  const isAdmin = currentUser.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You do not have permission to delete this post.");
  }

  const previousStatus = post.status;
  post.status = POST_STATUS.DELETED;
  await post.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.COMMUNITY_POST,
    entityId: postId,
    action: MODERATION_ACTION.DELETED,
    performedBy: currentUser.id,
    previousStatus,
    newStatus: POST_STATUS.DELETED,
  });
};

// ─────────────────────────────────────────────────
//  LIKE OPERATIONS
// ─────────────────────────────────────────────────

/**
 * Toggles like status on a post.
 */
export const toggleLikePost = async (postId, userId) => {
  const post = await Post.findOne({ _id: postId, status: POST_STATUS.PUBLISHED });
  if (!post) {
    throw new ApiError(404, "Post not found.");
  }

  const existingIndex = post.likes.findIndex(
    (id) => id.toString() === userId.toString()
  );

  let isLiked = false;

  if (existingIndex > -1) {
    post.likes.splice(existingIndex, 1);
    isLiked = false;
  } else {
    post.likes.push(userId);
    isLiked = true;
  }

  await post.save();

  return {
    isLiked,
    likeCount: post.likes.length,
  };
};

// ─────────────────────────────────────────────────
//  COMMENT OPERATIONS
// ─────────────────────────────────────────────────

/**
 * Creates a comment on a post and increments commentCount.
 */
export const createComment = async (postId, userId, data) => {
  const post = await Post.findOne({ _id: postId, status: POST_STATUS.PUBLISHED });
  if (!post) {
    throw new ApiError(404, "Post not found.");
  }

  const comment = await Comment.create({
    post: postId,
    author: userId,
    content: data.content,
    status: COMMENT_STATUS.PUBLISHED,
  });

  await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });

  const populated = await Comment.findById(comment._id).populate(
    "author",
    "fullName email role profileImage"
  );

  return sanitize(populated);
};

/**
 * Lists all published comments for a specific post.
 */
export const listCommentsForPost = async (postId) => {
  const post = await Post.findOne({ _id: postId, status: POST_STATUS.PUBLISHED });
  if (!post) {
    throw new ApiError(404, "Post not found.");
  }

  const comments = await Comment.find({ post: postId, status: COMMENT_STATUS.PUBLISHED })
    .populate("author", "fullName email role profileImage")
    .sort({ createdAt: 1 })
    .lean();

  return comments;
};

/**
 * Updates a comment (Owner or Admin).
 */
export const updateComment = async (commentId, currentUser, data) => {
  const comment = await Comment.findById(commentId);
  if (!comment || comment.status === COMMENT_STATUS.DELETED) {
    throw new ApiError(404, "Comment not found.");
  }

  const isOwner = comment.author.toString() === currentUser.id.toString();
  const isAdmin = currentUser.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You do not have permission to update this comment.");
  }

  const updated = await Comment.findByIdAndUpdate(
    commentId,
    { $set: { content: data.content } },
    { returnDocument: "after", runValidators: true }
  ).populate("author", "fullName email role profileImage");

  return sanitize(updated);
};

/**
 * Deletes a comment (Owner or Admin) and decrements commentCount.
 */
export const deleteComment = async (commentId, currentUser) => {
  const comment = await Comment.findById(commentId);
  if (!comment || comment.status === COMMENT_STATUS.DELETED) {
    throw new ApiError(404, "Comment not found.");
  }

  const isOwner = comment.author.toString() === currentUser.id.toString();
  const isAdmin = currentUser.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You do not have permission to delete this comment.");
  }

  comment.status = COMMENT_STATUS.DELETED;
  await comment.save();

  await Post.findByIdAndUpdate(comment.post, { $inc: { commentCount: -1 } });
};

// ─────────────────────────────────────────────────
//  ADMIN MODERATION OPERATIONS
// ─────────────────────────────────────────────────

/**
 * Admin: List all community posts across all statuses.
 */
export const listAllPostsAdmin = async ({ page = 1, limit = 20, status, category, search }) => {
  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { content: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;
  const total = await Post.countDocuments(filter);

  const posts = await Post.find(filter)
    .populate("author", "fullName email role profileImage canContribute")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    posts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Admin: Approve a community post for publication.
 */
export const approvePost = async (postId, adminUserId) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, "Post not found.");
  }

  if (post.status === POST_STATUS.PUBLISHED) {
    throw new ApiError(400, "Post is already published.");
  }

  const previousStatus = post.status;
  post.status = POST_STATUS.PUBLISHED;
  post.publishedAt = new Date();
  await post.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.COMMUNITY_POST,
    entityId: postId,
    action: MODERATION_ACTION.APPROVED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: POST_STATUS.PUBLISHED,
  });

  const populated = await Post.findById(postId).populate(
    "author",
    "fullName email role profileImage"
  );

  return sanitize(populated);
};

/**
 * Admin: Reject a community post.
 */
export const rejectPost = async (postId, adminUserId, reason) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, "Post not found.");
  }

  if (post.status === POST_STATUS.REJECTED) {
    throw new ApiError(400, "Post is already rejected.");
  }

  const previousStatus = post.status;
  post.status = POST_STATUS.REJECTED;
  post.rejectionReason = reason || "Post rejected during moderation.";
  await post.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.COMMUNITY_POST,
    entityId: postId,
    action: MODERATION_ACTION.REJECTED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: POST_STATUS.REJECTED,
    reason,
  });

  const populated = await Post.findById(postId).populate(
    "author",
    "fullName email role profileImage"
  );

  return sanitize(populated);
};

/**
 * Toggles pin status on a post.
 */
export const togglePinPost = async (postId, adminUserId) => {
  const post = await Post.findOne({ _id: postId, status: { $ne: POST_STATUS.DELETED } });
  if (!post) {
    throw new ApiError(404, "Post not found.");
  }

  post.isPinned = !post.isPinned;
  await post.save();

  const populated = await Post.findById(postId).populate(
    "author",
    "fullName email role profileImage"
  );

  return sanitize(populated);
};

/**
 * Hides a post (sets status to HIDDEN).
 */
export const hidePost = async (postId, adminUserId) => {
  const post = await Post.findById(postId);
  if (!post || post.status === POST_STATUS.DELETED) {
    throw new ApiError(404, "Post not found.");
  }

  const previousStatus = post.status;
  post.status = POST_STATUS.HIDDEN;
  await post.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.COMMUNITY_POST,
    entityId: postId,
    action: MODERATION_ACTION.SUSPENDED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: POST_STATUS.HIDDEN,
  });

  const populated = await Post.findById(postId).populate(
    "author",
    "fullName email role profileImage"
  );

  return sanitize(populated);
};

/**
 * Admin deletes a post (marks as DELETED).
 */
export const adminDeletePost = async (postId, adminUserId) => {
  const post = await Post.findById(postId);
  if (!post || post.status === POST_STATUS.DELETED) {
    throw new ApiError(404, "Post not found.");
  }

  const previousStatus = post.status;
  post.status = POST_STATUS.DELETED;
  await post.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.COMMUNITY_POST,
    entityId: postId,
    action: MODERATION_ACTION.DELETED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: POST_STATUS.DELETED,
  });
};

/**
 * Admin hides a comment.
 */
export const hideComment = async (commentId, adminUserId) => {
  const comment = await Comment.findById(commentId);
  if (!comment || comment.status === COMMENT_STATUS.DELETED) {
    throw new ApiError(404, "Comment not found.");
  }

  const previousStatus = comment.status;
  comment.status = COMMENT_STATUS.HIDDEN;
  await comment.save();

  await logModerationAction({
    entityType: ENTITY_TYPE.COMMUNITY_COMMENT,
    entityId: commentId,
    action: MODERATION_ACTION.SUSPENDED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: COMMENT_STATUS.HIDDEN,
  });

  const populated = await Comment.findById(commentId).populate(
    "author",
    "fullName email role profileImage"
  );

  return sanitize(populated);
};
