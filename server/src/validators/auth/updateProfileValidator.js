// ─────────────────────────────────────────────────
//  src/validators/auth/updateProfileValidator.js
//  Zod schema for PUT /api/auth/profile
// ─────────────────────────────────────────────────

import { z } from "zod";

/**
 * Update Profile Schema
 *
 * Editable fields:
 *  - fullName     : optional, trimmed, 3–100 chars
 *  - profileImage : optional, valid URL or file-path string
 *
 * Blocked fields (silently stripped by Zod's strict parsing):
 *  - email, password, role, isVerified
 *
 * At least one editable field must be present.
 */
export const updateProfileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, "Full name must be at least 3 characters.")
      .max(100, "Full name must not exceed 100 characters.")
      .optional(),

    // Accepts a URL (https://...) or a relative/absolute file path (/uploads/img.png).
    // Using z.string() instead of z.string().url() so local file paths are also valid.
    profileImage: z
      .string()
      .trim()
      .min(1, "Profile image path cannot be empty.")
      .optional()
      .nullable(),
  })
  .refine(
    (data) =>
      data.fullName !== undefined || data.profileImage !== undefined,
    {
      message: "At least one field (fullName or profileImage) must be provided.",
      path: [],
    }
  );
