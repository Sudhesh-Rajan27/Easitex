// ─────────────────────────────────────────────────
//  src/validators/auth/loginValidator.js
//  Zod schema for POST /api/auth/login
// ─────────────────────────────────────────────────

import { z } from "zod";

/**
 * Login Schema
 *
 * Rules:
 *  - email    : required, valid email, lowercased
 *  - password : required (no length min — wrong passwords give a generic error)
 */
export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required." })
    .trim()
    .email("Please provide a valid email address.")
    .toLowerCase(),

  password: z
    .string({ required_error: "Password is required." })
    .min(1, "Password is required."),
});
