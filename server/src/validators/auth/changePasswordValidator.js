// ─────────────────────────────────────────────────
//  src/validators/auth/changePasswordValidator.js
//  Zod schema for PUT /api/auth/change-password
// ─────────────────────────────────────────────────

import { z } from "zod";

/**
 * Change Password Schema
 *
 * Rules:
 *  - currentPassword : required
 *  - newPassword     : required, 8–100 chars
 *  - currentPassword and newPassword must NOT be identical
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: "Current password is required." })
      .min(1, "Current password is required."),

    newPassword: z
      .string({ required_error: "New password is required." })
      .min(8, "New password must be at least 8 characters.")
      .max(100, "New password must not exceed 100 characters."),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from the current password.",
    path: ["newPassword"],
  });
