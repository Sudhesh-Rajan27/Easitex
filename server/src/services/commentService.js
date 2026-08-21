// ─────────────────────────────────────────────────
//  src/services/commentService.js
//  Business logic for Forum Comments & Comment Likes
// ─────────────────────────────────────────────────

import ForumComment from "../models/forumCommentModel.js";
import ForumPost from "../models/forumPostModel.js";
import ForumLike from "../models/forumLikeModel.js";
import { COMMENT_STATUS, POST_STATUS, REPORT_TARGET_TYPES } from "../constants/forumConstants.js";

const SAFE_AUTHOR_FIELDS = "name fullName companyName role profileImage email";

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

export const commentService = {
  /**
   * 1. Add comment to post
   */
  async addComment(postId, authorId, content) {
    const post = await ForumPost.findById(postId);
    if (!post || post.status === POST_STATUS.DELETED) {
      const err = new Error("Forum post not found.");
      err.statusCode = 404;
      throw err;
    }

    const comment = await ForumComment.create({
      postId,
      authorId,
      content,
      status: COMMENT_STATUS.ACTIVE,
    });

    // Increment post commentsCount
    post.commentsCount += 1;
    await post.save();

    return await ForumComment.findById(comment._id).populate("authorId", SAFE_AUTHOR_FIELDS);
  },

  /**
   * 2. List comments for a post (paginated)
   */
  async getComments(postId, { page = 1, limit = 10 }, currentUserId = null) {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 10);
    const skip = (pageNum - 1) * limitNum;

    const filter = {
      postId,
      status: COMMENT_STATUS.ACTIVE,
    };

    const [rawComments, totalItems] = await Promise.all([
      ForumComment.find(filter)
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limitNum)
        .populate("authorId", SAFE_AUTHOR_FIELDS)
        .lean(),
      ForumComment.countDocuments(filter),
    ]);

    // Check user likes for each comment
    let likedCommentIds = new Set();
    if (currentUserId && rawComments.length > 0) {
      const commentIds = rawComments.map((c) => c._id);
      const userLikes = await ForumLike.find({
        targetType: REPORT_TARGET_TYPES.COMMENT,
        targetId: { $in: commentIds },
        userId: currentUserId,
      }).lean();
      likedCommentIds = new Set(userLikes.map((l) => l.targetId.toString()));
    }

    const comments = rawComments.map((c) => ({
      ...c,
      isLiked: likedCommentIds.has(c._id.toString()),
    }));

    const pagination = formatPagination(pageNum, limitNum, totalItems);

    return { comments, pagination };
  },

  /**
   * 3. Update comment (Author or Admin)
   */
  async updateComment(commentId, userId, userRole, content) {
    const comment = await ForumComment.findById(commentId);
    if (!comment || comment.status === COMMENT_STATUS.DELETED) {
      const err = new Error("Comment not found.");
      err.statusCode = 404;
      throw err;
    }

    if (comment.authorId.toString() !== userId.toString() && userRole !== "ADMIN") {
      const err = new Error("You are not authorized to edit this comment.");
      err.statusCode = 403;
      throw err;
    }

    comment.content = content;
    await comment.save();

    return await ForumComment.findById(comment._id).populate("authorId", SAFE_AUTHOR_FIELDS);
  },

  /**
   * 4. Delete comment (Author or Admin)
   */
  async deleteComment(commentId, userId, userRole) {
    const comment = await ForumComment.findById(commentId);
    if (!comment || comment.status === COMMENT_STATUS.DELETED) {
      const err = new Error("Comment not found.");
      err.statusCode = 404;
      throw err;
    }

    if (comment.authorId.toString() !== userId.toString() && userRole !== "ADMIN") {
      const err = new Error("You are not authorized to delete this comment.");
      err.statusCode = 403;
      throw err;
    }

    comment.status = COMMENT_STATUS.DELETED;
    await comment.save();

    // Decrement post commentsCount
    await ForumPost.findByIdAndUpdate(comment.postId, { $inc: { commentsCount: -1 } });

    return { success: true, message: "Comment deleted successfully." };
  },

  /**
   * 5. Like comment
   */
  async likeComment(commentId, userId) {
    const comment = await ForumComment.findById(commentId);
    if (!comment || comment.status !== COMMENT_STATUS.ACTIVE) {
      const err = new Error("Comment not found or inactive.");
      err.statusCode = 404;
      throw err;
    }

    try {
      await ForumLike.create({
        targetType: REPORT_TARGET_TYPES.COMMENT,
        targetId: commentId,
        userId,
      });

      comment.likesCount += 1;
      await comment.save();
    } catch (error) {
      if (error.code === 11000) {
        return { message: "Already liked this comment.", likesCount: comment.likesCount, isLiked: true };
      }
      throw error;
    }

    return { message: "Comment liked successfully.", likesCount: comment.likesCount, isLiked: true };
  },

  /**
   * 6. Unlike comment
   */
  async unlikeComment(commentId, userId) {
    const comment = await ForumComment.findById(commentId);
    if (!comment) {
      const err = new Error("Comment not found.");
      err.statusCode = 404;
      throw err;
    }

    const deleted = await ForumLike.findOneAndDelete({
      targetType: REPORT_TARGET_TYPES.COMMENT,
      targetId: commentId,
      userId,
    });

    if (deleted) {
      comment.likesCount = Math.max(0, comment.likesCount - 1);
      await comment.save();
    }

    return { message: "Comment unliked successfully.", likesCount: comment.likesCount, isLiked: false };
  },
};

export default commentService;
