// ─────────────────────────────────────────────────
//  src/utils/ApiResponse.js
//  Standardised JSON response helper
// ─────────────────────────────────────────────────

/**
 * ApiResponse — shapes every successful HTTP response consistently.
 *
 * @example
 *   res.status(200).json(new ApiResponse(200, data, "Fetched successfully"));
 */
class ApiResponse {
  /**
   * @param {number} statusCode - HTTP status code (2xx)
   * @param {*}      data       - The response payload
   * @param {string} [message]  - Optional human-readable message
   */
  constructor(statusCode, data, message = "Success") {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }
}

export default ApiResponse;
