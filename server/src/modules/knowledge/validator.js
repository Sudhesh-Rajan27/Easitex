// ─────────────────────────────────────────────────
//  src/modules/knowledge/validator.js
//  Zod schemas for Knowledge Hub endpoints (Phase 9)
// ─────────────────────────────────────────────────

import { z } from "zod";
import { CONTENT_TYPES, KNOWLEDGE_CATEGORIES } from "./model.js";

const CONTENT_TYPE_VALUES = Object.values(CONTENT_TYPES);
const CATEGORY_VALUES     = Object.values(KNOWLEDGE_CATEGORIES);

// ── Helpers ───────────────────────────────────────

/**
 * Preprocess tags: accepts
 *  - A JS array                 → used as-is
 *  - A JSON-encoded string "[...]" → parsed
 *  - A comma-separated string "a,b,c" → split
 *  - undefined / null           → empty array
 */
const parseTags = z.preprocess((val) => {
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
}, z.array(z.string().trim().min(1)).default([]));

// ── Create Article Schema ─────────────────────────

export const createArticleSchema = z.object({
  title: z
    .string({ required_error: "Title is required." })
    .trim()
    .min(3,   "Title must be at least 3 characters.")
    .max(200, "Title must not exceed 200 characters."),

  summary: z
    .string({ required_error: "Summary is required." })
    .trim()
    .min(10,  "Summary must be at least 10 characters.")
    .max(600, "Summary must not exceed 600 characters."),

  content: z
    .string({ required_error: "Content is required." })
    .min(50, "Content must be at least 50 characters.")
    .max(200_000, "Content exceeds the 200,000 character limit."),

  contentType: z
    .enum(CONTENT_TYPE_VALUES, {
      errorMap: () => ({
        message: `contentType must be one of: ${CONTENT_TYPE_VALUES.join(", ")}.`,
      }),
    })
    .default(CONTENT_TYPES.EDUCATIONAL_ARTICLE),

  category: z.enum(CATEGORY_VALUES, {
    errorMap: () => ({
      message: `Category must be one of: ${CATEGORY_VALUES.join(", ")}.`,
    }),
  }),

  tags: parseTags,

  // coverImage path is set from the uploaded file — not from req.body
});

// ── Update Article Schema ─────────────────────────

export const updateArticleSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3,   "Title must be at least 3 characters.")
      .max(200, "Title must not exceed 200 characters.")
      .optional(),

    summary: z
      .string()
      .trim()
      .min(10,  "Summary must be at least 10 characters.")
      .max(600, "Summary must not exceed 600 characters.")
      .optional(),

    content: z
      .string()
      .min(50, "Content must be at least 50 characters.")
      .max(200_000, "Content exceeds the 200,000 character limit.")
      .optional(),

    contentType: z
      .enum(CONTENT_TYPE_VALUES, {
        errorMap: () => ({
          message: `contentType must be one of: ${CONTENT_TYPE_VALUES.join(", ")}.`,
        }),
      })
      .optional(),

    category: z
      .enum(CATEGORY_VALUES, {
        errorMap: () => ({
          message: `Category must be one of: ${CATEGORY_VALUES.join(", ")}.`,
        }),
      })
      .optional(),

    tags: parseTags.optional(),
  })
  .refine((data) => Object.keys(data).filter(k => data[k] !== undefined).length > 0, {
    message: "At least one field must be provided to update.",
  });

// ── List Articles Query Schema ────────────────────

export const listArticlesSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10) || 1) : 1)),

  limit: z
    .string()
    .optional()
    .transform((val) => {
      const parsed = val ? parseInt(val, 10) : 12;
      return Math.min(Math.max(1, parsed || 12), 50); // clamp 1–50
    }),

  search: z.string().trim().optional(),

  category: z.enum(CATEGORY_VALUES).optional(),

  contentType: z.enum(CONTENT_TYPE_VALUES).optional(),

  tags: z
    .string()
    .optional()
    .transform((val) => (val ? val.split(",").map((t) => t.trim()).filter(Boolean) : undefined)),

  sort: z
    .enum(["newest", "oldest", "title"])
    .optional()
    .default("newest"),
});
