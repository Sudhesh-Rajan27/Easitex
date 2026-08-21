// ─────────────────────────────────────────────────
//  src/validators/auth/registerValidator.js
//  Zod schema for POST /api/auth/register
// ─────────────────────────────────────────────────

import { z } from "zod";
import { ROLES } from "../../constants/roles.js";

/**
 * Register Schema
 *
 * Rules:
 *  - fullName : required, trimmed, 3–100 chars
 *  - email    : required, valid email, lowercased
 *  - password : required, 8–100 chars
 *  - role     : NORMAL | COMPANY only — ADMIN registration is rejected
 */
export const registerSchema = z.object({
  fullName: z
    .string({ required_error: "Full name is required." })
    .trim()
    .min(3, "Full name must be at least 3 characters.")
    .max(100, "Full name must not exceed 100 characters."),

  email: z
    .string({ required_error: "Email is required." })
    .trim()
    .email("Please provide a valid email address.")
    .toLowerCase(),

  password: z
    .string({ required_error: "Password is required." })
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password must not exceed 100 characters."),

  role: z
    .enum([ROLES.NORMAL, ROLES.COMPANY], {
      errorMap: () => ({
        message: "Role must be NORMAL or COMPANY. Admin accounts cannot be created through public registration.",
      }),
    })
    .optional()
    .default(ROLES.NORMAL),
});
