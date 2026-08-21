// ─────────────────────────────────────────────────
//  src/utils/jwt.js
//  JWT helper — generate and verify tokens
// ─────────────────────────────────────────────────

import jwt from "jsonwebtoken";
import ApiError from "./ApiError.js";

/**
 * Signs a JWT containing the user's id and role.
 *
 * Payload shape: { id, role }
 * Secret  : process.env.JWT_SECRET
 * Expiry  : process.env.JWT_EXPIRES_IN  (e.g. "7d")
 *
 * @param {{ _id: string, role: string }} user - Mongoose user document
 * @returns {string} Signed JWT string
 */
export const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

/**
 * Verifies a JWT and returns its decoded payload.
 * Throws a 401 ApiError if the token is invalid or expired.
 *
 * @param {string} token - Raw JWT string
 * @returns {{ id: string, role: string, iat: number, exp: number }}
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired token.");
  }
};
