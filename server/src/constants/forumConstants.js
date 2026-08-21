// ─────────────────────────────────────────────────
//  src/constants/forumConstants.js
//  Centralized Enums & Constants for Community Forum
// ─────────────────────────────────────────────────

export const FORUM_CATEGORIES = Object.freeze({
  GENERAL:                  "GENERAL",
  SUSTAINABILITY:           "SUSTAINABILITY",
  COMPLIANCE:               "COMPLIANCE",
  REGULATIONS:              "REGULATIONS",
  LCA:                      "LCA",
  DIGITAL_PRODUCT_PASSPORT: "DIGITAL_PRODUCT_PASSPORT",
  CERTIFICATIONS:           "CERTIFICATIONS",
  ESG:                      "ESG",
});

export const POST_STATUS = Object.freeze({
  ACTIVE:  "ACTIVE",
  CLOSED:  "CLOSED",
  HIDDEN:  "HIDDEN",
  DELETED: "DELETED",
});

export const COMMENT_STATUS = Object.freeze({
  ACTIVE:  "ACTIVE",
  HIDDEN:  "HIDDEN",
  DELETED: "DELETED",
});

export const REPORT_TARGET_TYPES = Object.freeze({
  POST:    "POST",
  COMMENT: "COMMENT",
});

export const REPORT_REASONS = Object.freeze({
  SPAM:                  "SPAM",
  MISINFORMATION:        "MISINFORMATION",
  HARASSMENT:            "HARASSMENT",
  INAPPROPRIATE_CONTENT: "INAPPROPRIATE_CONTENT",
  OTHER:                 "OTHER",
});

export const REPORT_ACTIONS = Object.freeze({
  DISMISS:        "DISMISS",
  HIDE_CONTENT:   "HIDE_CONTENT",
  DELETE_CONTENT: "DELETE_CONTENT",
});

export const REPORT_STATUS = Object.freeze({
  PENDING:   "PENDING",
  RESOLVED:  "RESOLVED",
  DISMISSED: "DISMISSED",
});
