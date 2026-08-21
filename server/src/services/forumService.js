// ─────────────────────────────────────────────────
//  src/services/forumService.js
//  Business logic for Forum Posts, Likes, Search & Reporting
// ─────────────────────────────────────────────────

import ForumPost from "../models/forumPostModel.js";
import ForumLike from "../models/forumLikeModel.js";
import ForumComment from "../models/forumCommentModel.js";
import ForumReport from "../models/forumReportModel.js";
import CommunityPost from "../models/CommunityPost.js";
import CommunityComment from "../models/CommunityComment.js";
import User from "../models/User.js";
import { POST_STATUS, REPORT_TARGET_TYPES } from "../constants/forumConstants.js";

// Helper: safe projection for author fields (never expose password, JWT, or internal details)
const SAFE_AUTHOR_FIELDS = "name fullName companyName role profileImage email";

/** Format paginated response helper */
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

export const forumService = {
  /**
   * 1. Create a new forum post
   */
  async createPost(authorId, { title, content, category, tags }) {
    const post = await ForumPost.create({
      authorId,
      title,
      content,
      category,
      tags: Array.isArray(tags) ? tags : [],
      status: POST_STATUS.ACTIVE,
    });

    return await ForumPost.findById(post._id).populate("authorId", SAFE_AUTHOR_FIELDS);
  },

  /**
   * 2. List forum posts with category filter, search, sorting, and pagination
   */
  async getPosts({ page = 1, limit = 10, category, sort = "Latest", search, userRole }) {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 10);
    const skip = (pageNum - 1) * limitNum;

    // Filter condition: Non-admins see only ACTIVE posts
    const query = {
      status: userRole === "ADMIN" ? { $ne: POST_STATUS.DELETED } : POST_STATUS.ACTIVE,
    };

    if (category && category.toUpperCase() !== "ALL") {
      query.category = category.toUpperCase();
    }

    if (search && search.trim()) {
      const s = search.trim();
      query.$or = [
        { title: { $regex: s, $options: "i" } },
        { content: { $regex: s, $options: "i" } },
        { tags: { $in: [new RegExp(s, "i")] } },
      ];
    }

    // Sort order
    let sortOptions = { createdAt: -1 };
    const normalizedSort = (sort || "").toLowerCase().replace(/\s+|_/g, "");

    if (normalizedSort === "mostliked" || normalizedSort === "likes") {
      sortOptions = { likesCount: -1, createdAt: -1 };
    } else if (normalizedSort === "mostdiscussed" || normalizedSort === "comments") {
      sortOptions = { commentsCount: -1, createdAt: -1 };
    } else if (normalizedSort === "mostviewed" || normalizedSort === "views") {
      sortOptions = { viewsCount: -1, createdAt: -1 };
    }

    const [posts, totalItems] = await Promise.all([
      ForumPost.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .populate("authorId", SAFE_AUTHOR_FIELDS)
        .lean(),
      ForumPost.countDocuments(query),
    ]);

    const pagination = formatPagination(pageNum, limitNum, totalItems);

    return { posts, pagination };
  },

  /**
   * 3. Get single post by ID (increments viewsCount, fetches author info & like status)
   */
  async getPostById(postId, userId = null) {
    const post = await ForumPost.findByIdAndUpdate(
      postId,
      { $inc: { viewsCount: 1 } },
      { new: true }
    ).populate("authorId", SAFE_AUTHOR_FIELDS);

    if (!post || post.status === POST_STATUS.DELETED) {
      const err = new Error("Forum post not found.");
      err.statusCode = 404;
      throw err;
    }

    let isLiked = false;
    if (userId) {
      const likeExists = await ForumLike.exists({
        targetType: REPORT_TARGET_TYPES.POST,
        targetId: postId,
        userId,
      });
      isLiked = Boolean(likeExists);
    }

    return { post, isLiked };
  },

  /**
   * 4. Update post (Author or Admin)
   */
  async updatePost(postId, userId, userRole, updateData) {
    const post = await ForumPost.findById(postId);
    if (!post || post.status === POST_STATUS.DELETED) {
      const err = new Error("Forum post not found.");
      err.statusCode = 404;
      throw err;
    }

    // Authorization check
    if (post.authorId.toString() !== userId.toString() && userRole !== "ADMIN") {
      const err = new Error("You are not authorized to update this post.");
      err.statusCode = 403;
      throw err;
    }

    if (updateData.title !== undefined) post.title = updateData.title;
    if (updateData.content !== undefined) post.content = updateData.content;
    if (updateData.category !== undefined) post.category = updateData.category;
    if (updateData.tags !== undefined) post.tags = updateData.tags;
    if (updateData.status !== undefined && userRole === "ADMIN") post.status = updateData.status;

    await post.save();

    return await ForumPost.findById(post._id).populate("authorId", SAFE_AUTHOR_FIELDS);
  },

  /**
   * 5. Soft delete post (Author or Admin)
   */
  async deletePost(postId, userId, userRole) {
    const post = await ForumPost.findById(postId);
    if (!post || post.status === POST_STATUS.DELETED) {
      const err = new Error("Forum post not found.");
      err.statusCode = 404;
      throw err;
    }

    if (post.authorId.toString() !== userId.toString() && userRole !== "ADMIN") {
      const err = new Error("You are not authorized to delete this post.");
      err.statusCode = 403;
      throw err;
    }

    post.status = POST_STATUS.DELETED;
    await post.save();

    return { success: true, message: "Post deleted successfully." };
  },

  /**
   * 6. Like a post (enforces unique like per user)
   */
  async likePost(postId, userId) {
    const post = await ForumPost.findById(postId);
    if (!post || post.status !== POST_STATUS.ACTIVE) {
      const err = new Error("Post not found or inactive.");
      err.statusCode = 404;
      throw err;
    }

    try {
      await ForumLike.create({
        targetType: REPORT_TARGET_TYPES.POST,
        targetId: postId,
        userId,
      });

      // Increment likesCount
      post.likesCount += 1;
      await post.save();
    } catch (error) {
      // Duplicate key error (E11000) means user already liked this post
      if (error.code === 11000) {
        return { message: "Already liked this post.", likesCount: post.likesCount, isLiked: true };
      }
      throw error;
    }

    return { message: "Post liked successfully.", likesCount: post.likesCount, isLiked: true };
  },

  /**
   * 7. Unlike a post
   */
  async unlikePost(postId, userId) {
    const post = await ForumPost.findById(postId);
    if (!post) {
      const err = new Error("Post not found.");
      err.statusCode = 404;
      throw err;
    }

    const deleted = await ForumLike.findOneAndDelete({
      targetType: REPORT_TARGET_TYPES.POST,
      targetId: postId,
      userId,
    });

    if (deleted) {
      post.likesCount = Math.max(0, post.likesCount - 1);
      await post.save();
    }

    return { message: "Post unliked successfully.", likesCount: post.likesCount, isLiked: false };
  },

  /**
   * 8. Search posts (paginated)
   */
  async searchPosts({ query = "", page = 1, limit = 10 }) {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 10);
    const skip = (pageNum - 1) * limitNum;

    const s = query.trim();
    const filter = {
      status: POST_STATUS.ACTIVE,
      $or: [
        { title: { $regex: s, $options: "i" } },
        { content: { $regex: s, $options: "i" } },
        { tags: { $in: [new RegExp(s, "i")] } },
      ],
    };

    const [posts, totalItems] = await Promise.all([
      ForumPost.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate("authorId", SAFE_AUTHOR_FIELDS)
        .lean(),
      ForumPost.countDocuments(filter),
    ]);

    const pagination = formatPagination(pageNum, limitNum, totalItems);

    return { posts, pagination };
  },

  /**
   * 9. Report inappropriate content (Post or Comment)
   */
  async createReport(reporterId, { targetType, targetId, reason, description }) {
    if (targetType === REPORT_TARGET_TYPES.POST) {
      const post = (await CommunityPost.findById(targetId)) || (await ForumPost.findById(targetId));
      if (!post) {
        const err = new Error("Reported post not found.");
        err.statusCode = 404;
        throw err;
      }
    } else if (targetType === REPORT_TARGET_TYPES.COMMENT) {
      const comment = (await CommunityComment.findById(targetId)) || (await ForumComment.findById(targetId));
      if (!comment) {
        const err = new Error("Reported comment not found.");
        err.statusCode = 404;
        throw err;
      }
    }

    const report = await ForumReport.create({
      reporterId,
      targetType,
      targetId,
      reason,
      description: description || "",
    });

    return report;
  },
};

export default forumService;
