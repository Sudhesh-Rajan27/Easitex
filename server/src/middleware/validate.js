// ─────────────────────────────────────────────────
//  src/middleware/validate.js
//  Reusable Zod request-body validation middleware
// ─────────────────────────────────────────────────

import { errorResponse } from "../utils/response.js";

/**
 * Middleware factory: validate(schema)
 *
 * Runs schema.safeParse(req.body) against the provided Zod schema.
 *
 * On success  → replaces req.body with the sanitized / coerced output and calls next().
 * On failure  → returns a 400 error response with field-level details.
 *
 * Error response shape:
 * {
 *   "success": false,
 *   "message": "Validation failed.",
 *   "errors": [{ "field": "email", "message": "Email is required." }]
 * }
 *
 * Usage:
 *   router.post("/register", validate(registerSchema), authController.register);
 *   router.put("/profile",   authenticate, validate(updateProfileSchema), authController.updateProfile);
 *
 * @param {import('zod').ZodSchema} schema - Any Zod schema
 * @returns {import('express').RequestHandler}
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = (result.error.issues ?? []).map((issue) => ({
      field: issue.path.join(".") || "value",
      message: issue.message,
    }));

    return errorResponse(res, "Validation failed.", 400, errors);
  }

  // Replace body with the parsed output:
  //  - strings are trimmed
  //  - email is lowercased
  //  - unknown keys are stripped (Zod z.object() strips by default)
  req.body = result.data;
  next();
};

export default validate;
