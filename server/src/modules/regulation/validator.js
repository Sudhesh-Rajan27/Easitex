// ─────────────────────────────────────────────────
//  src/modules/regulation/validator.js
//  Zod schemas for Regulation Center (Phase 10)
// ─────────────────────────────────────────────────

import { z } from "zod";
import {
  REGULATION_TYPE,
  REGULATORY_STATUS,
  PUBLICATION_STATUS,
  JURISDICTION,
  AFFECTED_AREA,
  INDUSTRY,
} from "../../constants/regulationConstants.js";

// ── Enum value arrays ─────────────────────────────
const REGULATION_TYPE_VALUES    = Object.values(REGULATION_TYPE);
const REGULATORY_STATUS_VALUES  = Object.values(REGULATORY_STATUS);
const PUBLICATION_STATUS_VALUES = Object.values(PUBLICATION_STATUS);
const JURISDICTION_VALUES       = Object.values(JURISDICTION);
const AFFECTED_AREA_VALUES      = Object.values(AFFECTED_AREA);
const INDUSTRY_VALUES           = Object.values(INDUSTRY);

// ── Helpers ───────────────────────────────────────

/**
 * Handles arrays sent as: JS Array, JSON string, or comma-separated string
 * (common with multipart/form-data or application/json).
 */
const parseArrayField = (itemSchema, fieldName) =>
  z.preprocess(
    (val) => {
      if (Array.isArray(val)) return val;
      if (typeof val === "string") {
        const trimmed = val.trim();
        if (!trimmed) return [];
        if (trimmed.startsWith("[")) {
          try { return JSON.parse(trimmed); } catch { /* fall through */ }
        }
        return trimmed.split(",").map((t) => t.trim()).filter(Boolean);
      }
      return [];
    },
    z.array(itemSchema).default([])
  );

/** Coerce ISO string or Date to JS Date; returns null if absent. */
const optionalDate = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => {
    if (!val) return null;
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  });

// ── Sub-schema: Source ────────────────────────────

const sourceSchema = z.object({
  name:            z.string().trim().optional().nullable().default(null),
  url:             z.string().url("source.url must be a valid URL.").optional().nullable().default(null),
  documentTitle:   z.string().trim().optional().nullable().default(null),
  legalIdentifier: z.string().trim().optional().nullable().default(null),
}).optional().default(() => ({}));

// ── Sub-schema: Requirement ───────────────────────

const requirementSchema = z.object({
  title:         z.string().trim().min(2, "Requirement title must be at least 2 characters."),
  description:   z.string().trim().min(5, "Requirement description must be at least 5 characters."),
  category:      z.string().trim().optional().nullable().default(null),
  applicability: z.string().trim().optional().nullable().default(null),
  mandatory:     z.boolean().optional().default(true),
  status:        z.string().trim().optional().default("ACTIVE"),
});

// ── Sub-schema: Applicability ─────────────────────

const applicabilitySchema = z.object({
  industries:        parseArrayField(z.string().trim(), "applicability.industries"),
  companyTypes:      parseArrayField(z.string().trim(), "applicability.companyTypes"),
  regions:           parseArrayField(z.string().trim(), "applicability.regions"),
  productCategories: parseArrayField(z.string().trim(), "applicability.productCategories"),
  conditions:        parseArrayField(z.string().trim(), "applicability.conditions"),
}).optional().default(() => ({}));

// ── Sub-schema: Update (timeline entry) ───────────

const updateEntrySchema = z.object({
  date:        z.string().transform((val) => {
    const d = new Date(val);
    if (isNaN(d.getTime())) throw new Error("Invalid date in updates.");
    return d;
  }),
  title:       z.string().trim().min(2),
  description: z.string().trim().optional().nullable().default(null),
  source:      z.string().trim().optional().nullable().default(null),
});

// ─────────────────────────────────────────────────
//  Create Regulation Schema
// ─────────────────────────────────────────────────

export const createRegulationSchema = z.object({
  regulationCode: z
    .string({ required_error: "Regulation code is required." })
    .trim()
    .min(2,  "Regulation code must be at least 2 characters.")
    .max(60, "Regulation code must not exceed 60 characters.")
    .toUpperCase(),

  title: z
    .string({ required_error: "Title is required." })
    .trim()
    .min(3,   "Title must be at least 3 characters.")
    .max(300, "Title must not exceed 300 characters."),

  shortTitle: z.string().trim().max(100).optional().nullable().default(null),

  jurisdiction: z.enum(JURISDICTION_VALUES, {
    errorMap: () => ({ message: `jurisdiction must be one of: ${JURISDICTION_VALUES.join(", ")}.` }),
  }),

  region: z.string().trim().optional().nullable().default(null),

  regulationType: z.enum(REGULATION_TYPE_VALUES, {
    errorMap: () => ({ message: `regulationType must be one of: ${REGULATION_TYPE_VALUES.join(", ")}.` }),
  }),

  summary: z
    .string({ required_error: "Summary is required." })
    .trim()
    .min(10,  "Summary must be at least 10 characters.")
    .max(600, "Summary must not exceed 600 characters."),

  description: z
    .string({ required_error: "Description is required." })
    .trim()
    .min(20, "Description must be at least 20 characters."),

  regulatoryStatus: z.enum(REGULATORY_STATUS_VALUES).optional().default(REGULATORY_STATUS.ACTIVE),

  publicationStatus: z.enum(PUBLICATION_STATUS_VALUES).optional().default(PUBLICATION_STATUS.DRAFT),

  effectiveDate: optionalDate.optional().default(null),

  complianceDate: optionalDate.optional().default(null),

  source: sourceSchema,

  requirements: z
    .preprocess(
      (val) => {
        if (Array.isArray(val)) return val;
        if (typeof val === "string") {
          try { return JSON.parse(val); } catch { return []; }
        }
        return [];
      },
      z.array(requirementSchema).default([])
    ),

  applicability: z
    .preprocess(
      (val) => {
        if (typeof val === "string") {
          try { return JSON.parse(val); } catch { return {}; }
        }
        return val;
      },
      applicabilitySchema
    ),

  affectedAreas: parseArrayField(
    z.enum(AFFECTED_AREA_VALUES, {
      errorMap: () => ({ message: `affectedAreas items must be one of: ${AFFECTED_AREA_VALUES.join(", ")}.` }),
    }),
    "affectedAreas"
  ),

  industries: parseArrayField(
    z.enum(INDUSTRY_VALUES, {
      errorMap: () => ({ message: `industries items must be one of: ${INDUSTRY_VALUES.join(", ")}.` }),
    }),
    "industries"
  ),

  tags: parseArrayField(z.string().trim().min(1), "tags"),

  updates: z
    .preprocess(
      (val) => {
        if (Array.isArray(val)) return val;
        if (typeof val === "string") {
          try { return JSON.parse(val); } catch { return []; }
        }
        return [];
      },
      z.array(updateEntrySchema).default([])
    ),
}).passthrough();

// ─────────────────────────────────────────────────
//  Update Regulation Schema
//  All fields optional — at least one must be present.
// ─────────────────────────────────────────────────

export const updateRegulationSchema = z
  .object({
    title:          z.string().trim().min(3).max(300).optional(),
    shortTitle:     z.string().trim().max(100).optional().nullable(),
    jurisdiction:   z.enum(JURISDICTION_VALUES).optional(),
    region:         z.string().trim().optional().nullable(),
    regulationType: z.enum(REGULATION_TYPE_VALUES).optional(),
    summary:        z.string().trim().min(10).max(600).optional(),
    description:    z.string().trim().min(20).optional(),
    regulatoryStatus:  z.enum(REGULATORY_STATUS_VALUES).optional(),
    publicationStatus: z.enum(PUBLICATION_STATUS_VALUES).optional(),
    effectiveDate:  optionalDate.optional(),
    complianceDate: optionalDate.optional(),
    source:         sourceSchema.optional(),
    requirements: z
      .preprocess(
        (val) => {
          if (Array.isArray(val)) return val;
          if (typeof val === "string") { try { return JSON.parse(val); } catch { return undefined; } }
          return val;
        },
        z.array(requirementSchema).optional()
      ),
    applicability: z
      .preprocess(
        (val) => {
          if (typeof val === "string") { try { return JSON.parse(val); } catch { return undefined; } }
          return val;
        },
        applicabilitySchema.optional()
      ),
    affectedAreas: parseArrayField(z.enum(AFFECTED_AREA_VALUES), "affectedAreas").optional(),
    industries:    parseArrayField(z.enum(INDUSTRY_VALUES), "industries").optional(),
    tags:          parseArrayField(z.string().trim().min(1), "tags").optional(),
    updates: z
      .preprocess(
        (val) => {
          if (Array.isArray(val)) return val;
          if (typeof val === "string") { try { return JSON.parse(val); } catch { return undefined; } }
          return val;
        },
        z.array(updateEntrySchema).optional()
      ),
  })
  .passthrough()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update.",
  });

// ─────────────────────────────────────────────────
//  List Regulations Query Schema
// ─────────────────────────────────────────────────

export const listRegulationsSchema = z.object({
  page: z
    .string().optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10) || 1) : 1)),

  limit: z
    .string().optional()
    .transform((val) => {
      const parsed = val ? parseInt(val, 10) : 12;
      return Math.min(Math.max(1, parsed || 12), 100);
    }),

  search: z.string().trim().optional(),

  jurisdiction:      z.enum(JURISDICTION_VALUES).optional(),
  regulationType:    z.enum(REGULATION_TYPE_VALUES).optional(),
  regulatoryStatus:  z.enum(REGULATORY_STATUS_VALUES).optional(),
  publicationStatus: z.enum(PUBLICATION_STATUS_VALUES).optional(),

  affectedArea: z.enum(AFFECTED_AREA_VALUES).optional(),
  industry:     z.enum(INDUSTRY_VALUES).optional(),
  tag:          z.string().trim().optional(),

  sort: z
    .enum(["newest", "oldest", "title"])
    .optional()
    .default("newest"),

  adminAll: z.union([z.boolean(), z.string()]).optional(),
});
