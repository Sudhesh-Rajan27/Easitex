// ─────────────────────────────────────────────────
//  src/utils/response.js
//  Standardized API response helpers
// ─────────────────────────────────────────────────

/**
 * Send a consistent success response.
 *
 * Shape:
 * {
 *   "success": true,
 *   "message": "...",
 *   "data": {}
 * }
 *
 * @param {import('express').Response} res
 * @param {string} message     - Human-readable success message
 * @param {*}      [data={}]   - Response payload (object, array, or null)
 * @param {number} [statusCode=200] - HTTP status code (2xx)
 */
export const successResponse = (res, message, data = {}, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const paginatedSuccessResponse = (res, message, data, pagination, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination,
  });
};


/**
 * Send a consistent error response.
 *
 * Shape (without errors):
 * {
 *   "success": false,
 *   "message": "..."
 * }
 *
 * Shape (with field-level errors):
 * {
 *   "success": false,
 *   "message": "Validation failed.",
 *   "errors": [{ "field": "email", "message": "Email is required." }]
 * }
 *
 * @param {import('express').Response} res
 * @param {string}   message          - Human-readable error message
 * @param {number}   [statusCode=400] - HTTP status code (4xx / 5xx)
 * @param {Array}    [errors=[]]      - Optional field-level error details
 */
export const errorResponse = (res, message, statusCode = 400, errors = []) => {
  const body = { success: false, message };

  if (errors.length > 0) {
    body.errors = errors;
  }

  return res.status(statusCode).json(body);
};
