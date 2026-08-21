// ─────────────────────────────────────────────────
//  src/services/authService.js
//  All authentication business logic lives here.
//  Controllers only call these functions.
// ─────────────────────────────────────────────────

import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { generateToken } from "../utils/jwt.js";

// ─────────────────────────────────────────────────
//  Private Helpers
// ─────────────────────────────────────────────────

/**
 * Converts a Mongoose user document to a plain object and removes the password.
 * Always use this before returning a user in any response.
 *
 * @param {import('mongoose').Document} user
 * @returns {object}
 */
const sanitizeUser = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

// ─────────────────────────────────────────────────
//  Register
// ─────────────────────────────────────────────────

/**
 * Creates a new user account and returns a signed JWT + sanitized user.
 *
 * Steps:
 *  1. Guard against duplicate emails
 *  2. Create user (password is hashed by the Mongoose pre-save hook)
 *  3. Generate JWT
 *
 * @param {{ fullName: string, email: string, password: string, role?: string }} data
 * @returns {Promise<{ token: string, user: object }>}
 */
export const registerUser = async ({ fullName, email, password, role }) => {
  // 1. Duplicate email guard
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  // 2. Create — bcrypt hashing is handled by the User model's pre-save hook
  const user = await User.create({ fullName, email, password, role });

  // 3. Token
  const token = generateToken(user);

  return { token, user: sanitizeUser(user) };
};

// ─────────────────────────────────────────────────
//  Login
// ─────────────────────────────────────────────────

/**
 * Authenticates a user with email + password and returns a JWT + sanitized user.
 *
 * Uses a generic "Invalid email or password" message to prevent user enumeration.
 *
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ token: string, user: object }>}
 */
export const loginUser = async ({ email, password }) => {
  // password is excluded by default (select: false on schema) — opt back in
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    // Same error for "not found" and "wrong password" to prevent enumeration
    throw new ApiError(401, "Invalid email or password.");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const token = generateToken(user);

  return { token, user: sanitizeUser(user) };
};

// ─────────────────────────────────────────────────
//  Get Profile
// ─────────────────────────────────────────────────

/**
 * Returns the authenticated user's public profile fields.
 *
 * @param {string} userId - MongoDB ObjectId from req.user._id
 * @returns {Promise<object>}
 */
export const getProfile = async (userId) => {
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    companyName: user.companyName,
    industry: user.industry,
    country: user.country,
    profileImage: user.profileImage,
    isVerified: user.isVerified,
    canContribute: user.canContribute,
  };
};

export const updateProfile = async (userId, data) => {
  const allowedUpdates = {};
  if (data.fullName !== undefined) allowedUpdates.fullName = data.fullName;
  if (data.companyName !== undefined) allowedUpdates.companyName = data.companyName;
  if (data.industry !== undefined) allowedUpdates.industry = data.industry;
  if (data.country !== undefined) allowedUpdates.country = data.country;
  if (data.profileImage !== undefined) allowedUpdates.profileImage = data.profileImage;

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: allowedUpdates },
    { returnDocument: "after", runValidators: true }
  ).select("-password");

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return sanitizeUser(user);
};

export const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Return success message to prevent user enumeration
    return { message: "If an account exists, a 6-digit OTP code has been sent." };
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.resetOTP = otp;
  user.resetOTPExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  await user.save();

  console.log(`[AUTH SERVICE] Password reset OTP for ${email}: ${otp}`);
  return { message: "If an account exists, a 6-digit OTP code has been sent.", otp };
};

export const resetPassword = async ({ email, otp, newPassword }) => {
  const user = await User.findOne({
    email,
    resetOTP: otp,
    resetOTPExpires: { $gt: new Date() },
  }).select("+password");

  if (!user) {
    throw new ApiError(400, "Invalid or expired OTP code.");
  }

  user.password = newPassword;
  user.resetOTP = null;
  user.resetOTPExpires = null;
  await user.save();

  return { message: "Password reset successful." };
};

export const verifyEmail = async ({ email, otp }) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  user.isVerified = true;
  user.emailVerificationOTP = null;
  user.emailVerificationExpires = null;
  await user.save();

  return { message: "Email verified successfully.", isVerified: true };
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select("+password");
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, "Current password is incorrect.");
  }

  user.password = newPassword;
  await user.save();
};
