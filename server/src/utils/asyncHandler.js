// ─────────────────────────────────────────────────
//  src/utils/asyncHandler.js
//  Eliminates repetitive try/catch in async controllers
// ─────────────────────────────────────────────────

/**
 * Wraps an async Express route handler.
 * Any rejected promise or thrown error is forwarded to next(err),
 * which triggers the centralized error middleware in app.js.
 *
 * Usage:
 *   export const myHandler = asyncHandler(async (req, res) => { ... });
 *
 * @param {Function} fn - Async (req, res, next) handler
 * @returns {Function}  Express middleware function
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
