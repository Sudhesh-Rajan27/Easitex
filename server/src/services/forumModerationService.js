// ─────────────────────────────────────────────────
//  src/services/forumModerationService.js
//  Business logic for Admin Moderation & Content Management
// ─────────────────────────────────────────────────

import ForumReport from "../models/forumReportModel.js";
import ForumPost from "../models/forumPostModel.js";
import ForumComment from "../models/forumCommentModel.js";
import CommunityPost from "../models/CommunityPost.js";
import CommunityComment from "../models/CommunityComment.js";
import {
  POST_STATUS,
  COMMENT_STATUS,
  REPORT_ACTIONS,
  REPORT_STATUS,
  REPORT_TARGET_TYPES,
} from "../constants/forumConstants.js";

const SAFE_USER_FIELDS = "name fullName companyName role profileImage email";

const formatPagination = (page, limit, totalItems) => {
  const currentPage = Math.max(1, parseInt(page) || 1);
  const itemsPerPage = Math.max(1, parseInt(limit) || 10);
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

  return {
    currentPage,
    totalPages,
    totalItems,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
  };
};

export const forumModerationService = {
  /**
   * 1. List reports (ADMIN only, includes user-flagged content & pending posts)
   */
  async getReports({ page = 1, limit = 10, status = "PENDING" }) {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 10);

    const filter = {};
    const reqStatus = (status || "PENDING").toUpperCase();
    if (reqStatus !== "ALL") {
      filter.status = reqStatus;
    }

    const [rawReports, pendingPosts] = await Promise.all([
      ForumReport.find(filter)
        .sort({ createdAt: -1 })
        .populate("reporterId", SAFE_USER_FIELDS)
        .populate("resolvedBy", SAFE_USER_FIELDS)
        .lean(),
      reqStatus === "PENDING" || reqStatus === "ALL"
        ? CommunityPost.find({ status: "PENDING_REVIEW" })
            .populate("author", SAFE_USER_FIELDS)
            .sort({ createdAt: -1 })
            .lean()
        : Promise.resolve([]),
    ]);

    // Populate reported target post or comment details dynamically
    const populatedReports = await Promise.all(
      rawReports.map(async (rep) => {
        let targetContent = null;
        try {
          if (rep.targetType === REPORT_TARGET_TYPES.POST || rep.targetType === "POST") {
            const post =
              (await CommunityPost.findById(rep.targetId).populate("author", SAFE_USER_FIELDS).lean()) ||
              (await ForumPost.findById(rep.targetId).populate("author", SAFE_USER_FIELDS).lean());
            if (post) {
              targetContent = {
                _id: post._id,
                title: post.title,
                content: post.content,
                category: post.category,
                author: post.author,
              };
            }
          } else if (rep.targetType === REPORT_TARGET_TYPES.COMMENT || rep.targetType === "COMMENT") {
            const comment =
              (await CommunityComment.findById(rep.targetId).populate("author", SAFE_USER_FIELDS).lean()) ||
              (await ForumComment.findById(rep.targetId).populate("author", SAFE_USER_FIELDS).lean());
            if (comment) {
              targetContent = {
                _id: comment._id,
                content: comment.content,
                author: comment.author,
              };
            }
          }
        } catch (err) {
          console.error("Error populating report target:", err);
        }

        return {
          ...rep,
          targetContent,
        };
      })
    );

    // Convert pending CommunityPost entries into moderation cards
    const pendingCards = pendingPosts.map((post) => ({
      _id: `pending_${post._id}`,
      targetType: "POST",
      targetId: post._id,
      reason: "PENDING_APPROVAL",
      description: "Community discussion post queued for moderator review.",
      reporterId: post.author,
      status: "PENDING",
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      isPendingPost: true,
      targetContent: {
        _id: post._id,
        title: post.title,
        content: post.content,
        category: post.category,
        author: post.author,
      },
    }));

    const combined = [...pendingCards, ...populatedReports].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const totalItems = combined.length;
    const skip = (pageNum - 1) * limitNum;
    const paginatedReports = combined.slice(skip, skip + limitNum);

    const pagination = formatPagination(pageNum, limitNum, totalItems);

    return { reports: paginatedReports, pagination };
  },

  /**
   * 2. Resolve a report (ADMIN only)
   * Actions: APPROVE | DISMISS | HIDE_CONTENT | DELETE_CONTENT
   */
  async resolveReport(reportId, adminId, { action }) {
    const isSyntheticPending = String(reportId).startsWith("pending_");
    const targetPostId = isSyntheticPending ? String(reportId).replace("pending_", "") : null;

    if (isSyntheticPending && targetPostId) {
      if (action === "APPROVE" || action === "DISMISS") {
        await CommunityPost.findByIdAndUpdate(targetPostId, {
          status: POST_STATUS.PUBLISHED,
          publishedAt: new Date(),
        });
      } else if (action === "HIDE_CONTENT") {
        await CommunityPost.findByIdAndUpdate(targetPostId, { status: POST_STATUS.HIDDEN });
      } else if (action === "DELETE_CONTENT") {
        await CommunityPost.findByIdAndUpdate(targetPostId, { status: POST_STATUS.DELETED });
      }
      return { _id: reportId, status: "RESOLVED", actionTaken: action };
    }

    const report = await ForumReport.findById(reportId);
    if (!report) {
      // Check if reportId is directly a CommunityPost ID
      const directPost = await CommunityPost.findById(reportId);
      if (directPost) {
        if (action === "APPROVE" || action === "DISMISS") {
          directPost.status = POST_STATUS.PUBLISHED;
          directPost.publishedAt = new Date();
        } else if (action === "HIDE_CONTENT") {
          directPost.status = POST_STATUS.HIDDEN;
        } else if (action === "DELETE_CONTENT") {
          directPost.status = POST_STATUS.DELETED;
        }
        await directPost.save();
        return { _id: reportId, status: "RESOLVED", actionTaken: action };
      }

      const err = new Error("Report not found.");
      err.statusCode = 404;
      throw err;
    }

    if (action === "APPROVE") {
      if (report.targetType === REPORT_TARGET_TYPES.POST || report.targetType === "POST") {
        await Promise.all([
          CommunityPost.findByIdAndUpdate(report.targetId, { status: POST_STATUS.PUBLISHED, publishedAt: new Date() }),
          ForumPost.findByIdAndUpdate(report.targetId, { status: POST_STATUS.PUBLISHED, publishedAt: new Date() }),
        ]);
      }
    } else if (action === REPORT_ACTIONS.HIDE_CONTENT || action === "HIDE_CONTENT" || action === REPORT_ACTIONS.DELETE_CONTENT || action === "DELETE_CONTENT") {
      const targetStatus =
        action === REPORT_ACTIONS.HIDE_CONTENT || action === "HIDE_CONTENT"
          ? POST_STATUS.HIDDEN
          : POST_STATUS.DELETED;

      if (report.targetType === REPORT_TARGET_TYPES.POST || report.targetType === "POST") {
        await Promise.all([
          CommunityPost.findByIdAndUpdate(report.targetId, { status: targetStatus }),
          ForumPost.findByIdAndUpdate(report.targetId, { status: targetStatus }),
        ]);
      } else if (report.targetType === REPORT_TARGET_TYPES.COMMENT || report.targetType === "COMMENT") {
        const commentStatus =
          action === REPORT_ACTIONS.HIDE_CONTENT || action === "HIDE_CONTENT"
            ? COMMENT_STATUS.HIDDEN
            : COMMENT_STATUS.DELETED;
        await Promise.all([
          CommunityComment.findByIdAndUpdate(report.targetId, { status: commentStatus }),
          ForumComment.findByIdAndUpdate(report.targetId, { status: commentStatus }),
        ]);
      }
    }

    report.status = action === REPORT_ACTIONS.DISMISS ? REPORT_STATUS.DISMISSED : REPORT_STATUS.RESOLVED;
    report.actionTaken = action;
    report.resolvedBy = adminId;
    report.resolvedAt = new Date();
    await report.save();

    return report;
  },

  /**
   * 3. Hide a post directly (ADMIN only)
   */
  async hidePost(postId, adminId) {
    const post = await ForumPost.findById(postId);
    if (!post) {
      const err = new Error("Post not found.");
      err.statusCode = 404;
      throw err;
    }

    post.status = POST_STATUS.HIDDEN;
    await post.save();

    return { success: true, message: "Post hidden successfully.", post };
  },

  /**
   * 4. Hide a comment directly (ADMIN only)
   */
  async hideComment(commentId, adminId) {
    const comment = await ForumComment.findById(commentId);
    if (!comment) {
      const err = new Error("Comment not found.");
      err.statusCode = 404;
      throw err;
    }

    comment.status = COMMENT_STATUS.HIDDEN;
    await comment.save();

    return { success: true, message: "Comment hidden successfully.", comment };
  },
};

export default forumModerationService;
