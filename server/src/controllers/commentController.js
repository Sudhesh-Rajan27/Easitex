// ─────────────────────────────────────────────────
//  src/controllers/commentController.js
//  HTTP Handlers for Forum Comments & Comment Likes
// ─────────────────────────────────────────────────

import asyncHandler from "../utils/asyncHandler.js";
import { successResponse, paginatedSuccessResponse } from "../utils/response.js";
import commentService from "../services/commentService.js";

/**
 * @route   POST /api/forum/posts/:postId/comments
 * @desc    Add a comment to a discussion post
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const addComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const authorId = req.user.id;
  const { content } = req.body;

  const comment = await commentService.addComment(postId, authorId, content);

  return successResponse(res, "Comment added successfully.", comment, 201);
});

/**
 * @route   GET /api/forum/posts/:postId/comments
 * @desc    Get paginated comments for a post
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const getComments = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { page, limit } = req.query;
  const currentUserId = req.user?.id;

  const { comments, pagination } = await commentService.getComments(
    postId,
    { page, limit },
    currentUserId
  );

  return paginatedSuccessResponse(res, "Comments retrieved successfully.", comments, pagination);
});

/**
 * @route   PUT /api/forum/comments/:id
 * @desc    Update a comment (Author or Admin)
 * @access  Private (Author, ADMIN)
 */
export const updateComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;
  const { content } = req.body;

  const updatedComment = await commentService.updateComment(id, userId, userRole, content);

  return successResponse(res, "Comment updated successfully.", updatedComment);
});

/**
 * @route   DELETE /api/forum/comments/:id
 * @desc    Soft delete a comment (Author or Admin)
 * @access  Private (Author, ADMIN)
 */
export const deleteComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  const result = await commentService.deleteComment(id, userId, userRole);

  return successResponse(res, result.message, {});
});

/**
 * @route   POST /api/forum/comments/:id/like
 * @desc    Like a comment
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const likeComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await commentService.likeComment(id, userId);

  return successResponse(res, result.message, result);
});

/**
 * @route   DELETE /api/forum/comments/:id/like
 * @desc    Unlike a comment
 * @access  Private (NORMAL, COMPANY, ADMIN)
 */
export const unlikeComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await commentService.unlikeComment(id, userId);

  return successResponse(res, result.message, result);
});
