import ContributorRequest from "../../models/ContributorRequest.js";
import User from "../../models/User.js";
import ApiError from "../../utils/ApiError.js";
import { CONTRIBUTOR_STATUS } from "../../constants/contributorConstants.js";
import { logModerationAction } from "../../services/moderationLogService.js";
import { MODERATION_ACTION, ENTITY_TYPE } from "../../constants/moderationConstants.js";

const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

/**
 * Normal or Company user requests contributor access.
 */
export const requestContributorAccess = async (userId, data) => {
  // Check if user already is a contributor
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (user.canContribute) {
    throw new ApiError(400, "Contributor access is already active for this account.");
  }

  // Check for any PENDING requests
  const pendingRequest = await ContributorRequest.findOne({
    user: userId,
    status: CONTRIBUTOR_STATUS.PENDING,
  });

  if (pendingRequest) {
    throw new ApiError(400, "You already have a pending contributor request.");
  }

  // Allow requesting again if rejected or revoked or suspended
  const request = await ContributorRequest.create({
    user: userId,
    professionalBackground: data.professionalBackground,
    organization: data.organization,
    areasOfExpertise: data.areasOfExpertise,
    reasonForContribution: data.reasonForContribution,
    credentials: data.credentials || [],
    sourceOfCredibility: data.sourceOfCredibility,
    status: CONTRIBUTOR_STATUS.PENDING,
  });

  await logModerationAction({
    entityType: ENTITY_TYPE.CONTRIBUTOR_REQUEST,
    entityId: request._id,
    action: MODERATION_ACTION.SUBMITTED,
    performedBy: userId,
    newStatus: CONTRIBUTOR_STATUS.PENDING,
  });

  return sanitize(request);
};

/**
 * Admin view contributor requests.
 */
export const listContributorRequests = async ({ page = 1, limit = 20, status }) => {
  const filter = {};
  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const total = await ContributorRequest.countDocuments(filter);

  const requests = await ContributorRequest.find(filter)
    .populate("user", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    requests,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Admin view specific contributor request.
 */
export const getContributorRequestById = async (requestId) => {
  const request = await ContributorRequest.findById(requestId)
    .populate("user", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email")
    .lean();

  if (!request) {
    throw new ApiError(404, "Contributor request not found.");
  }

  return request;
};

/**
 * Admin approves contributor request.
 */
export const approveContributorRequest = async (requestId, adminUserId, notes) => {
  const request = await ContributorRequest.findById(requestId);
  if (!request) {
    throw new ApiError(404, "Contributor request not found.");
  }

  if (request.status === CONTRIBUTOR_STATUS.APPROVED) {
    throw new ApiError(400, "Request is already approved.");
  }

  // Self-approval protection
  if (request.user.toString() === adminUserId.toString()) {
    throw new ApiError(400, "Admins cannot review or approve their own requests.");
  }

  const previousStatus = request.status;

  // Update request
  request.status = CONTRIBUTOR_STATUS.APPROVED;
  request.reviewedBy = adminUserId;
  request.reviewedAt = new Date();
  if (notes !== undefined) {
    request.adminNotes = notes;
  }
  await request.save();

  // Update user
  await User.findByIdAndUpdate(request.user, { $set: { canContribute: true } });

  await logModerationAction({
    entityType: ENTITY_TYPE.CONTRIBUTOR_REQUEST,
    entityId: request._id,
    action: MODERATION_ACTION.APPROVED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: CONTRIBUTOR_STATUS.APPROVED,
    reason: notes,
  });

  const populated = await ContributorRequest.findById(requestId)
    .populate("user", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email");

  return sanitize(populated);
};

/**
 * Admin rejects contributor request.
 */
export const rejectContributorRequest = async (requestId, adminUserId, notes) => {
  const request = await ContributorRequest.findById(requestId);
  if (!request) {
    throw new ApiError(404, "Contributor request not found.");
  }

  if (request.status === CONTRIBUTOR_STATUS.REJECTED) {
    throw new ApiError(400, "Request is already rejected.");
  }

  if (request.user.toString() === adminUserId.toString()) {
    throw new ApiError(400, "Admins cannot review or reject their own requests.");
  }

  const previousStatus = request.status;

  // Update request
  request.status = CONTRIBUTOR_STATUS.REJECTED;
  request.reviewedBy = adminUserId;
  request.reviewedAt = new Date();
  if (notes !== undefined) {
    request.adminNotes = notes;
  }
  await request.save();

  // Update user
  await User.findByIdAndUpdate(request.user, { $set: { canContribute: false } });

  await logModerationAction({
    entityType: ENTITY_TYPE.CONTRIBUTOR_REQUEST,
    entityId: request._id,
    action: MODERATION_ACTION.REJECTED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: CONTRIBUTOR_STATUS.REJECTED,
    reason: notes,
  });

  const populated = await ContributorRequest.findById(requestId)
    .populate("user", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email");

  return sanitize(populated);
};

/**
 * Admin suspends contributor request & privileges.
 */
export const suspendContributorRequest = async (requestId, adminUserId, notes) => {
  const request = await ContributorRequest.findById(requestId);
  if (!request) {
    throw new ApiError(404, "Contributor request not found.");
  }

  if (request.user.toString() === adminUserId.toString()) {
    throw new ApiError(400, "Admins cannot review or suspend their own requests.");
  }

  const previousStatus = request.status;

  request.status = CONTRIBUTOR_STATUS.SUSPENDED;
  request.reviewedBy = adminUserId;
  request.reviewedAt = new Date();
  if (notes !== undefined) {
    request.adminNotes = notes;
  }
  await request.save();

  await User.findByIdAndUpdate(request.user, { $set: { canContribute: false } });

  await logModerationAction({
    entityType: ENTITY_TYPE.CONTRIBUTOR_REQUEST,
    entityId: request._id,
    action: MODERATION_ACTION.SUSPENDED,
    performedBy: adminUserId,
    previousStatus,
    newStatus: CONTRIBUTOR_STATUS.SUSPENDED,
    reason: notes,
  });

  const populated = await ContributorRequest.findById(requestId)
    .populate("user", "fullName email role canContribute")
    .populate("reviewedBy", "fullName email");

  return sanitize(populated);
};

/**
 * Admin revokes user contribution privileges.
 */
export const revokeContributorStatus = async (userId, adminUserId, notes) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (!user.canContribute) {
    throw new ApiError(400, "User is not currently an active contributor.");
  }

  if (user._id.toString() === adminUserId.toString()) {
    throw new ApiError(400, "Admins cannot revoke their own privileges.");
  }

  // Revoke user status
  user.canContribute = false;
  await user.save();

  // Mark all approved requests as REVOKED
  await ContributorRequest.updateMany(
    { user: userId, status: CONTRIBUTOR_STATUS.APPROVED },
    {
      $set: {
        status: CONTRIBUTOR_STATUS.REVOKED,
        reviewedBy: adminUserId,
        reviewedAt: new Date(),
        adminNotes: notes || "Contribution privileges revoked by Admin.",
      },
    }
  );

  await logModerationAction({
    entityType: ENTITY_TYPE.CONTRIBUTOR_REQUEST,
    entityId: userId,
    action: MODERATION_ACTION.REVOKED,
    performedBy: adminUserId,
    previousStatus: CONTRIBUTOR_STATUS.APPROVED,
    newStatus: CONTRIBUTOR_STATUS.REVOKED,
    reason: notes,
  });
};

/**
 * Normal user gets their latest contributor request details.
 */
export const getLatestUserRequest = async (userId) => {
  const request = await ContributorRequest.findOne({ user: userId })
    .sort({ createdAt: -1 })
    .populate("reviewedBy", "fullName email")
    .lean();
  return request ? sanitize(request) : null;
};

/**
 * Gets normalized contributor credibility status for user (GET /api/contributors/status).
 */
export const getContributorStatus = async (userId) => {
  const user = await User.findById(userId).select("role canContribute").lean();
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  // Admin can always publish
  if (user.role === "ADMIN") {
    return { status: CONTRIBUTOR_STATUS.APPROVED, canPublish: true };
  }

  const latestRequest = await ContributorRequest.findOne({ user: userId })
    .sort({ createdAt: -1 })
    .lean();

  if (!latestRequest) {
    return { status: "NONE", canPublish: Boolean(user.canContribute) };
  }

  return {
    status: latestRequest.status,
    canPublish: user.canContribute && latestRequest.status === CONTRIBUTOR_STATUS.APPROVED,
  };
};
