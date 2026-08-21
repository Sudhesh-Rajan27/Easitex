// ─────────────────────────────────────────────────
//  src/validators/forumValidator.js
//  Zod Validation Schemas for Forum Posts, Comments & Reports
// ─────────────────────────────────────────────────

import { z } from "zod";
import {
  FORUM_CATEGORIES,
  POST_STATUS,
  REPORT_TARGET_TYPES,
  REPORT_REASONS,
  REPORT_ACTIONS,
} from "../constants/forumConstants.js";

const categoriesArray = Object.values(FORUM_CATEGORIES);
const postStatusesArray = Object.values(POST_STATUS);
const targetTypesArray = Object.values(REPORT_TARGET_TYPES);
const reasonsArray = Object.values(REPORT_REASONS);
const actionsArray = Object.values(REPORT_ACTIONS);

// ── 1. Create Post Schema ─────────────────────────
export const createPostSchema = z.object({
  title: z
    .string({ required_error: "Post title is required." })
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(200, "Title cannot exceed 200 characters."),

  content: z
    .string({ required_error: "Post content is required." })
    .trim()
    .min(10, "Content must be at least 10 characters."),

  category: z
    .enum(categoriesArray, {
      errorMap: () => ({ message: "Invalid forum category." }),
    })
    .optional()
    .default(FORUM_CATEGORIES.GENERAL),

  tags: z
    .array(z.string().trim())
    .optional()
    .default([]),
});

// ── 2. Update Post Schema ─────────────────────────
export const updatePostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(200, "Title cannot exceed 200 characters.")
    .optional(),

  content: z
    .string()
    .trim()
    .min(10, "Content must be at least 10 characters.")
    .optional(),

  category: z
    .enum(categoriesArray)
    .optional(),

  tags: z.array(z.string().trim()).optional(),

  status: z
    .enum(postStatusesArray)
    .optional(),
});

// ── 3. Create Comment Schema ──────────────────────
export const createCommentSchema = z.object({
  content: z
    .string({ required_error: "Comment content is required." })
    .trim()
    .min(1, "Comment content cannot be empty."),
});

// ── 4. Update Comment Schema ──────────────────────
export const updateCommentSchema = z.object({
  content: z
    .string({ required_error: "Comment content is required." })
    .trim()
    .min(1, "Comment content cannot be empty."),
});

// ── 5. Create Report Schema ───────────────────────
export const createReportSchema = z.object({
  targetType: z.enum(targetTypesArray, {
    errorMap: () => ({ message: "Target type must be POST or COMMENT." }),
  }),

  targetId: z
    .string({ required_error: "Target ID is required." })
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid target ID format."),

  reason: z.enum(reasonsArray, {
    errorMap: () => ({ message: "Invalid report reason." }),
  }),

  description: z.string().trim().optional().default(""),
});

// ── 6. Admin Resolve Report Schema ────────────────
export const resolveReportSchema = z.object({
  action: z.enum(actionsArray, {
    errorMap: () => ({ message: "Action must be DISMISS, HIDE_CONTENT, or DELETE_CONTENT." }),
  }),
});
