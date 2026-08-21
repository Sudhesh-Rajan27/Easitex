// ─────────────────────────────────────────────────
//  src/modules/community/controller.js
//  HTTP handlers for Community Forum (Posts, Comments, Likes, Pins)
// ─────────────────────────────────────────────────

import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse, errorResponse } from "../../utils/response.js";
import * as communityService from "./service.js";
import { listPostsSchema }   from "./validator.js";

// ─────────────────────────────────────────────────
//  POST HANDLERS
// ─────────────────────────────────────────────────

export const createPost = asyncHandler(async (req, res) => {
  const data = await communityService.createPost(req.user.id, req.body);
  return successResponse(res, "Post created successfully and submitted for review.", data, 201);
});

export const listPosts = asyncHandler(async (req, res) => {
  const result = listPostsSchema.safeParse(req.query);
  if (!result.success) {
    const errors = (result.error.issues ?? []).map((i) => ({
      field:   i.path.join(".") || "query",
      message: i.message,
    }));
    return errorResponse(res, "Invalid query parameters.", 400, errors);
  }

  const data = await communityService.listPosts(result.data, req.user.id);
  return successResponse(res, "Posts fetched successfully.", data);
});

export const getPostById = asyncHandler(async (req, res) => {
  const data = await communityService.getPostById(req.params.id, req.user);
  return successResponse(res, "Post fetched successfully.", data);
});

export const updatePost = asyncHandler(async (req, res) => {
  const data = await communityService.updatePost(req.params.id, req.user, req.body);
  return successResponse(res, "Post updated successfully.", data);
});

export const deletePost = asyncHandler(async (req, res) => {
  await communityService.deletePost(req.params.id, req.user);
  return successResponse(res, "Post deleted successfully.");
});

// ─────────────────────────────────────────────────
//  LIKE HANDLERS
// ─────────────────────────────────────────────────

export const toggleLikePost = asyncHandler(async (req, res) => {
  const data = await communityService.toggleLikePost(req.params.id, req.user.id);
  const msg = data.isLiked ? "Post liked." : "Post unliked.";
  return successResponse(res, msg, data);
});

// ─────────────────────────────────────────────────
//  COMMENT HANDLERS
// ─────────────────────────────────────────────────

export const createComment = asyncHandler(async (req, res) => {
  const data = await communityService.createComment(req.params.id, req.user.id, req.body);
  return successResponse(res, "Comment added successfully.", data, 201);
});

export const listComments = asyncHandler(async (req, res) => {
  const data = await communityService.listCommentsForPost(req.params.id);
  return successResponse(res, "Comments fetched successfully.", data);
});

export const updateComment = asyncHandler(async (req, res) => {
  const data = await communityService.updateComment(req.params.id, req.user, req.body);
  return successResponse(res, "Comment updated successfully.", data);
});

export const deleteComment = asyncHandler(async (req, res) => {
  await communityService.deleteComment(req.params.id, req.user);
  return successResponse(res, "Comment deleted successfully.");
});

// ─────────────────────────────────────────────────
//  MODERATION HANDLERS (ADMIN ONLY)
// ─────────────────────────────────────────────────

export const adminListPosts = asyncHandler(async (req, res) => {
  const { page, limit, status, category, search } = req.query;
  const data = await communityService.listAllPostsAdmin({
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
    status,
    category,
    search,
  });
  return successResponse(res, "Admin posts list fetched successfully.", data);
});

export const adminGetPostById = asyncHandler(async (req, res) => {
  const data = await communityService.getPostById(req.params.id, req.user);
  return successResponse(res, "Post details fetched successfully.", data);
});

export const approvePost = asyncHandler(async (req, res) => {
  const data = await communityService.approvePost(req.params.id, req.user.id);
  return successResponse(res, "Post approved and published successfully.", data);
});

export const rejectPost = asyncHandler(async (req, res) => {
  const data = await communityService.rejectPost(
    req.params.id,
    req.user.id,
    req.body.reason || req.body.adminNotes
  );
  return successResponse(res, "Post rejected successfully.", data);
});

export const togglePinPost = asyncHandler(async (req, res) => {
  const data = await communityService.togglePinPost(req.params.id, req.user.id);
  const msg = data.isPinned ? "Post pinned successfully." : "Post unpinned successfully.";
  return successResponse(res, msg, data);
});

export const hidePost = asyncHandler(async (req, res) => {
  const data = await communityService.hidePost(req.params.id, req.user.id);
  return successResponse(res, "Post hidden successfully.", data);
});

export const adminDeletePost = asyncHandler(async (req, res) => {
  await communityService.adminDeletePost(req.params.id, req.user.id);
  return successResponse(res, "Post deleted by admin successfully.");
});

export const hideComment = asyncHandler(async (req, res) => {
  const data = await communityService.hideComment(req.params.id, req.user.id);
  return successResponse(res, "Comment hidden successfully.", data);
});
