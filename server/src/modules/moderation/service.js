import ContributorRequest from "../../models/ContributorRequest.js";
import InsightSubmission from "../../models/InsightSubmission.js";
import CommunityPost from "../../models/CommunityPost.js";
import KnowledgeArticle, { RAG_STATUS } from "../knowledge/model.js";
import ModerationLog from "../../models/ModerationLog.js";
import { CONTRIBUTOR_STATUS } from "../../constants/contributorConstants.js";
import { SUBMISSION_STATUS } from "../../constants/insightConstants.js";
import { POST_STATUS } from "../../constants/communityConstants.js";

/**
 * Returns summary metrics for admin moderation dashboard.
 */
export const getModerationSummary = async () => {
  const [
    pendingContributors,
    pendingInsights,
    pendingCommunityPosts,
    indexingFailures,
  ] = await Promise.all([
    ContributorRequest.countDocuments({ status: CONTRIBUTOR_STATUS.PENDING }),
    InsightSubmission.countDocuments({ status: SUBMISSION_STATUS.PENDING_REVIEW }),
    CommunityPost.countDocuments({ status: POST_STATUS.PENDING_REVIEW }),
    KnowledgeArticle.countDocuments({ ragStatus: RAG_STATUS.FAILED }),
  ]);

  // Count unverified/pending sources in PENDING_REVIEW submissions
  const pendingSubmissionsWithSources = await InsightSubmission.find({
    status: SUBMISSION_STATUS.PENDING_REVIEW,
    "sources.verificationStatus": "PENDING",
  }).select("sources").lean();

  let pendingSources = 0;
  for (const sub of pendingSubmissionsWithSources) {
    if (sub.sources && Array.isArray(sub.sources)) {
      pendingSources += sub.sources.filter(
        (s) => s.verificationStatus === "PENDING" || !s.verificationStatus
      ).length;
    }
  }

  return {
    pendingContributors,
    pendingInsights,
    pendingCommunityPosts,
    pendingSources,
    indexingFailures,
  };
};

/**
 * Returns paginated moderation audit logs.
 */
export const listModerationLogs = async ({ page = 1, limit = 20, entityType, action, performedBy }) => {
  const filter = {};
  if (entityType) filter.entityType = entityType;
  if (action) filter.action = action;
  if (performedBy) filter.performedBy = performedBy;

  const skip = (page - 1) * limit;
  const total = await ModerationLog.countDocuments(filter);

  const logs = await ModerationLog.find(filter)
    .populate("performedBy", "fullName email role")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    logs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};
