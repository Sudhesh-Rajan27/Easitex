// ─────────────────────────────────────────────────
//  src/constants/roles.js
//  User role definitions — single source of truth
// ─────────────────────────────────────────────────

/**
 * Application role constants.
 * Import these wherever role strings are needed to avoid magic strings.
 *
 * @readonly
 * @enum {string}
 */
export const ROLES = Object.freeze({
  NORMAL: "NORMAL",
  COMPANY: "COMPANY",
  ADMIN: "ADMIN",
});
