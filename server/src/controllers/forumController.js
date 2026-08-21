// ─────────────────────────────────────────────────
//  src/controllers/forumController.js
//  HTTP Handlers for Forum Posts, Search, Likes & Reporting
// ─────────────────────────────────────────────────

import asyncHandler from "../utils/asyncHandler.js";
import { successResponse, paginatedSuccessResponse } from "../utils/response.js";
import forumService from "../services/forumService.js";

/**
 * @route   POST /api/forum/posts
 * @desc    Create a new discussion post
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const createPost = asyncHandler(async (req, res) => {
  const post = await forumService.createPost(req.user.id, req.body);
  return successResponse(res, "Discussion post created successfully.", post, 201);
});

/**
 * @route   GET /api/forum/posts
 * @desc    List posts with pagination, category filtering, search & sorting
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const getPosts = asyncHandler(async (req, res) => {
  const { page, limit, category, sort, search } = req.query;
  const userRole = req.user?.role || "NORMAL";

  const { posts, pagination } = await forumService.getPosts({
    page,
    limit,
    category,
    sort,
    search,
    userRole,
  });

  return paginatedSuccessResponse(res, "Discussion posts retrieved successfully.", posts, pagination);
});

/**
 * @route   GET /api/forum/posts/:id
 * @desc    Get single post details with author info & user like status
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const getPostById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await forumService.getPostById(id, userId);

  return successResponse(res, "Discussion post details retrieved successfully.", {
    post: result.post,
    isLiked: result.isLiked,
  });
});

/**
 * @route   PUT /api/forum/posts/:id
 * @desc    Update a post (Author or Admin)
 * @access  Private (Author, ADMIN)
 */
export const updatePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  const updatedPost = await forumService.updatePost(id, userId, userRole, req.body);

  return successResponse(res, "Discussion post updated successfully.", updatedPost);
});

/**
 * @route   DELETE /api/forum/posts/:id
 * @desc    Soft delete a post (Author or Admin)
 * @access  Private (Author, ADMIN)
 */
export const deletePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  const result = await forumService.deletePost(id, userId, userRole);

  return successResponse(res, result.message, {});
});

/**
 * @route   POST /api/forum/posts/:id/like
 * @desc    Like a discussion post (Prevents duplicate likes)
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const likePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await forumService.likePost(id, userId);

  return successResponse(res, result.message, result);
});

/**
 * @route   DELETE /api/forum/posts/:id/like
 * @desc    Unlike a discussion post
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const unlikePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await forumService.unlikePost(id, userId);

  return successResponse(res, result.message, result);
});

/**
 * @route   GET /api/forum/search
 * @desc    Search posts by title, content, or tags with pagination
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const searchPosts = asyncHandler(async (req, res) => {
  const { query, q, page, limit } = req.query;
  const searchQuery = query || q || "";

  const { posts, pagination } = await forumService.searchPosts({
    query: searchQuery,
    page,
    limit,
  });

  return paginatedSuccessResponse(res, "Search results retrieved successfully.", posts, pagination);
});

/**
 * @route   POST /api/forum/reports
 * @desc    Report inappropriate post or comment
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const reportContent = asyncHandler(async (req, res) => {
  const reporterId = req.user.id;

  const report = await forumService.createReport(reporterId, req.body);

  return successResponse(res, "Report submitted successfully. Thank you for keeping the community safe.", report, 201);
});
