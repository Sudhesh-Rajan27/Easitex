// ─────────────────────────────────────────────────
//  src/middleware/authenticate.js
//  JWT Bearer token authentication middleware
// ─────────────────────────────────────────────────

import User from "../models/User.js";
import { verifyToken } from "../utils/jwt.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Middleware: authenticate
 *
 * Reads the Authorization: Bearer <token> header, verifies the JWT,
 * queries the database for the latest user data, and attaches a
 * standardized req.user object before calling next().
 *
 * Unexpected errors (DB failures, etc.) are forwarded to the
 * centralized error handler via next(error) — no manual responses.
 *
 * Success flow:
 *   Request → Read Header → Extract Token → Verify JWT → Find User → req.user → next()
 *
 * Failure responses (all 401):
 *   - Missing / malformed Authorization header
 *   - Invalid or expired token
 *   - User no longer exists in the database
 */
const authenticate = asyncHandler(async (req, _res, next) => {
  // ── Step 1: Read and validate the Authorization header ──────────

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ApiError(401, "Access token is required.");
  }

  // ── Step 2: Extract the token ────────────────────────────────────

  const token = authHeader.split(" ")[1];

  // Guard: reject if the header was "Bearer " with nothing after it
  if (!token || token.trim() === "") {
    throw new ApiError(401, "Access token is required.");
  }

  // ── Step 3: Verify JWT (throws ApiError 401 on failure) ──────────

  // verifyToken wraps jwt.verify and throws ApiError(401, "Invalid or expired token.")
  // on any JsonWebTokenError, TokenExpiredError, or NotBeforeError.
  const decoded = verifyToken(token);

  // ── Step 4: Fetch the latest user from the database ──────────────

  // Select only the fields needed across all protected routes.
  // Password is intentionally never selected.
  const user = await User.findById(decoded.id).select(
    "_id fullName email role profileImage isVerified"
  );

  if (!user) {
    throw new ApiError(401, "User no longer exists.");
  }

  // ── Step 5: Attach standardized user object to req.user ──────────

  // Normalized plain object — consistent shape for every downstream
  // module (Auth, Compliance, LCA, Community, DPP, AI, etc.).
  // Using user._id as `id` avoids exposing the internal `_id` naming.
  req.user = {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    profileImage: user.profileImage,
    isVerified: user.isVerified,
  };

  // ── Step 6: Proceed ───────────────────────────────────────────────

  next();
});

export default authenticate;
