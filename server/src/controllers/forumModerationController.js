// ─────────────────────────────────────────────────
//  src/controllers/forumModerationController.js
//  HTTP Handlers for Admin Forum Moderation
// ─────────────────────────────────────────────────

import asyncHandler from "../utils/asyncHandler.js";
import { successResponse, paginatedSuccessResponse } from "../utils/response.js";
import forumModerationService from "../services/forumModerationService.js";

/**
 * @route   GET /api/forum/admin/reports
 * @desc    Get reports list (ADMIN only)
 * @access  Private (ADMIN)
 */
export const getReports = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;

  const { reports, pagination } = await forumModerationService.getReports({
    page,
    limit,
    status,
  });

  return paginatedSuccessResponse(res, "Forum reports retrieved successfully.", reports, pagination);
});

/**
 * @route   PUT /api/forum/admin/reports/:id
 * @desc    Resolve a report (DISMISS | HIDE_CONTENT | DELETE_CONTENT)
 * @access  Private (ADMIN)
 */
export const resolveReport = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const adminId = req.user.id;
  const { action } = req.body;

  const resolved = await forumModerationService.resolveReport(id, adminId, { action });

  return successResponse(res, `Report resolved with action: ${action}`, resolved);
});

/**
 * @route   PUT /api/forum/admin/posts/:id/hide
 * @desc    Hide a discussion post
 * @access  Private (ADMIN)
 */
export const hidePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const adminId = req.user.id;

  const result = await forumModerationService.hidePost(id, adminId);

  return successResponse(res, result.message, result.post);
});

/**
 * @route   PUT /api/forum/admin/comments/:id/hide
 * @desc    Hide a comment
 * @access  Private (ADMIN)
 */
export const hideComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const adminId = req.user.id;

  const result = await forumModerationService.hideComment(id, adminId);

  return successResponse(res, result.message, result.comment);
});
