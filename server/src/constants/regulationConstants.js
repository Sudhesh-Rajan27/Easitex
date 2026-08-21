// ─────────────────────────────────────────────────
//  src/constants/regulationConstants.js
//  Centralized enums for Regulation Center (Phase 10)
//  Import from here — never hard-code strings in models/validators.
// ─────────────────────────────────────────────────

/**
 * Regulation type — what kind of legal instrument it is.
 */
export const REGULATION_TYPE = Object.freeze({
  REGULATION: "REGULATION", // EU Regulation — directly applicable in all member states
  DIRECTIVE:  "DIRECTIVE",  // EU Directive — requires national transposition
  STANDARD:   "STANDARD",   // Technical/voluntary standard (ISO, EN, etc.)
  ACT:        "ACT",        // National Act or Law
  POLICY:     "POLICY",     // Government policy or strategy document
});

/**
 * Regulatory status — the real-world lifecycle status of the regulation itself.
 * NOT the company's compliance status with it.
 */
export const REGULATORY_STATUS = Object.freeze({
  PROPOSED: "PROPOSED", // Regulation is in proposal/consultation stage
  UPCOMING: "UPCOMING", // Adopted but not yet in force
  ACTIVE:   "ACTIVE",   // Currently in force
  ARCHIVED: "ARCHIVED", // Superseded, repealed, or expired
});

/**
 * Publication status — EasiTex's own editorial lifecycle for a regulation record.
 * Decoupled from regulatory status.
 */
export const PUBLICATION_STATUS = Object.freeze({
  DRAFT:     "DRAFT",     // Admin-only; not visible to users
  PUBLISHED: "PUBLISHED", // Live and visible to all users
  ARCHIVED:  "ARCHIVED",  // Hidden from public; record preserved
});

/**
 * Jurisdiction — the primary legal jurisdiction of the regulation.
 */
export const JURISDICTION = Object.freeze({
  EU:     "EU",
  USA:    "USA",
  UK:     "UK",
  GLOBAL: "GLOBAL",
  OTHER:  "OTHER",
});

/**
 * Affected areas — domains within the business that a regulation touches.
 * Used to link regulations to company assessment data and AI context.
 */
export const AFFECTED_AREA = Object.freeze({
  PACKAGING:                "PACKAGING",
  PRODUCT_DESIGN:           "PRODUCT_DESIGN",
  RECYCLABILITY:            "RECYCLABILITY",
  WASTE_MANAGEMENT:         "WASTE_MANAGEMENT",
  MATERIALS:                "MATERIALS",
  CARBON_EMISSIONS:         "CARBON_EMISSIONS",
  ENERGY:                   "ENERGY",
  WATER:                    "WATER",
  SUPPLY_CHAIN:             "SUPPLY_CHAIN",
  TRACEABILITY:             "TRACEABILITY",
  DIGITAL_PRODUCT_PASSPORT: "DIGITAL_PRODUCT_PASSPORT",
  TEXTILE_CERTIFICATION:    "TEXTILE_CERTIFICATION",
  REPORTING:                "REPORTING",
});

/**
 * Industries — textile-related industry sectors.
 */
export const INDUSTRY = Object.freeze({
  TEXTILE:  "TEXTILE",
  GARMENTS: "GARMENTS",
  APPAREL:  "APPAREL",
  FOOTWEAR: "FOOTWEAR",
  GENERAL:  "GENERAL",
});

/**
 * RAG status — ChromaDB indexing state for the regulation record.
 */
export const RAG_STATUS = Object.freeze({
  PENDING:      "PENDING",
  INDEXED:      "INDEXED",
  FAILED:       "FAILED",
  NOT_REQUIRED: "NOT_REQUIRED",
});
