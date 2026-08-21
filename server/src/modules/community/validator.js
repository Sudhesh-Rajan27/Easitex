// ─────────────────────────────────────────────────
//  src/modules/community/validator.js
//  Zod validation schemas for Community Posts & Comments
// ─────────────────────────────────────────────────

import { z } from "zod";
import { POST_CATEGORIES } from "./model.js";

const CATEGORY_VALUES = Object.values(POST_CATEGORIES);

const parseTags = z.preprocess((val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        return JSON.parse(trimmed);
      } catch {
        /* fall through */
      }
    }
    return trimmed.split(",").map((t) => t.trim()).filter(Boolean);
  }
  return [];
}, z.array(z.string().trim().min(1)).default([]));

// ── Create Post Schema ────────────────────────────

export const createPostSchema = z.object({
  title: z
    .string({ required_error: "Title is required." })
    .trim()
    .min(3,   "Title must be at least 3 characters.")
    .max(200, "Title must not exceed 200 characters."),

  content: z
    .string({ required_error: "Content is required." })
    .trim()
    .min(10, "Content must be at least 10 characters."),

  category: z
    .enum(CATEGORY_VALUES, {
      errorMap: () => ({
        message: `Category must be one of: ${CATEGORY_VALUES.join(", ")}.`,
      }),
    })
    .optional()
    .default(POST_CATEGORIES.GENERAL),

  tags: parseTags,
});

// ── Update Post Schema ────────────────────────────

export const updatePostSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3,   "Title must be at least 3 characters.")
      .max(200, "Title must not exceed 200 characters.")
      .optional(),

    content: z
      .string()
      .trim()
      .min(10, "Content must be at least 10 characters.")
      .optional(),

    category: z.enum(CATEGORY_VALUES).optional(),

    tags: parseTags.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update post.",
  });

// ── Create Comment Schema ─────────────────────────

export const createCommentSchema = z.object({
  content: z
    .string({ required_error: "Comment content is required." })
    .trim()
    .min(1,   "Comment cannot be empty.")
    .max(1000, "Comment cannot exceed 1000 characters."),
});

// ── Update Comment Schema ─────────────────────────

export const updateCommentSchema = z.object({
  content: z
    .string({ required_error: "Comment content is required." })
    .trim()
    .min(1,   "Comment cannot be empty.")
    .max(1000, "Comment cannot exceed 1000 characters."),
});

// ── Query Posts Schema ────────────────────────────

export const listPostsSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10)) || 1 : 1)),

  limit: z
    .string()
    .optional()
    .transform((val) => {
      const parsed = val ? parseInt(val, 10) : 10;
      return Math.min(Math.max(1, parsed || 10), 100);
    }),

  search: z.string().trim().optional(),

  category: z.enum(CATEGORY_VALUES).optional(),
});
