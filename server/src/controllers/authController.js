// ─────────────────────────────────────────────────
//  src/controllers/authController.js
//  Thin HTTP handlers — receive, delegate, respond.
//  No business logic here; it all lives in authService.
// ─────────────────────────────────────────────────

import asyncHandler from "../utils/asyncHandler.js";
import { successResponse } from "../utils/response.js";
import * as authService from "../services/authService.js";

// ─────────────────────────────────────────────────
//  POST /api/auth/register
// ─────────────────────────────────────────────────

/**
 * Register a new user (NORMAL or COMPANY roles only).
 * Validation is handled upstream by validate(registerSchema).
 */
export const register = asyncHandler(async (req, res) => {
  const data = await authService.registerUser(req.body);
  return successResponse(res, "Registration successful.", data, 201);
});

// ─────────────────────────────────────────────────
//  POST /api/auth/login
// ─────────────────────────────────────────────────

/**
 * Authenticate an existing user and return a JWT.
 */
export const login = asyncHandler(async (req, res) => {
  const data = await authService.loginUser(req.body);
  return successResponse(res, "Login successful.", data);
});

// ─────────────────────────────────────────────────
//  GET /api/auth/profile  [Protected]
// ─────────────────────────────────────────────────

/**
 * Return the authenticated user's public profile.
 * req.user is attached by the authenticate middleware.
 */
export const logout = asyncHandler(async (req, res) => {
  return successResponse(res, "Logout successful.");
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const data = await authService.forgotPassword(req.body.email);
  return successResponse(res, data.message, data);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const data = await authService.resetPassword(req.body);
  return successResponse(res, data.message);
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const data = await authService.verifyEmail(req.body);
  return successResponse(res, data.message, data);
});

export const getProfile = asyncHandler(async (req, res) => {
  const data = await authService.getProfile(req.user.id);
  return successResponse(res, "Profile fetched successfully.", data);
});

// ─────────────────────────────────────────────────
//  PUT /api/auth/profile  [Protected]
// ─────────────────────────────────────────────────

/**
 * Update allowed profile fields (fullName, profileImage).
 * Immutable fields are blocked at the validator layer.
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const data = await authService.updateProfile(req.user.id, req.body);
  return successResponse(res, "Profile updated successfully.", data);
});

export const uploadProfilePicture = asyncHandler(async (req, res) => {
  const imagePath = req.file ? `/uploads/avatars/${req.file.filename}` : req.body.profileImage;
  const data = await authService.updateProfile(req.user.id, { profileImage: imagePath });
  return successResponse(res, "Profile picture uploaded successfully.", data);
});

// ─────────────────────────────────────────────────
//  PUT /api/auth/change-password  [Protected]
// ─────────────────────────────────────────────────

/**
 * Change the authenticated user's password.
 * Verifies current password before persisting the new one.
 */
export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  return successResponse(res, "Password changed successfully.");
});
