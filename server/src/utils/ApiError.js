// ─────────────────────────────────────────────────
//  src/utils/ApiError.js
//  Custom operational error class
// ─────────────────────────────────────────────────

/**
 * ApiError — a structured error for HTTP responses.
 * Thrown inside services/controllers and caught by the global error handler.
 *
 * @example
 *   throw new ApiError(404, "User not found");
 */
class ApiError extends Error {
  /**
   * @param {number} statusCode  - HTTP status code (4xx / 5xx)
   * @param {string} message     - Human-readable error message
   * @param {Array}  [errors=[]] - Validation or field-level errors
   */
  constructor(statusCode, message, errors = []) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true; // Distinguishes expected errors from bugs

    // Preserve original stack trace in V8 environments
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;
