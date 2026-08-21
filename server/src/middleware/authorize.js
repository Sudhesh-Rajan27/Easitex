// ─────────────────────────────────────────────────
//  src/middleware/authorize.js
//  Role-based authorization middleware factory
// ─────────────────────────────────────────────────

import ApiError from "../utils/ApiError.js";

/**
 * Middleware factory: authorize(...allowedRoles)
 *
 * Returns a middleware function that restricts route access to users
 * whose role is included in the provided list of allowed roles.
 *
 * MUST always be placed AFTER the `authenticate` middleware in the
 * route chain so that req.user is already populated.
 *
 * @param {...string} allowedRoles - One or more role strings (from ROLES constants).
 *   Do not hardcode role names here — import ROLES from src/constants/roles.js
 *   in the routes file and pass them as arguments.
 * @returns {import('express').RequestHandler}
 *
 * @example — Admin only
 *   router.post("/articles", authenticate, authorize("ADMIN"), handler);
 *
 * @example — Company + Admin
 *   router.get("/assessment", authenticate, authorize("COMPANY", "ADMIN"), handler);
 *
 * @example — All authenticated users
 *   router.get("/community", authenticate, authorize("NORMAL", "COMPANY", "ADMIN"), handler);
 */
const authorize = (...allowedRoles) => {
  return (req, _res, next) => {
    // ── Step 1: Confirm authenticate ran first ──────────────────────
    // req.user is attached by authenticate; its absence means the
    // middleware chain was wired incorrectly.
    if (!req.user) {
      return next(new ApiError(401, "Authentication required."));
    }

    // ── Step 2: Check role membership ──────────────────────────────
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, "You do not have permission to access this resource.")
      );
    }

    // ── Step 3: Authorized — proceed to the next handler ───────────
    next();
  };
};

export default authorize;
