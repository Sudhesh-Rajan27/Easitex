import { z } from "zod";
import { SOURCE_TYPES, CONTENT_TYPES } from "../constants/insightConstants.js";
import { KNOWLEDGE_CATEGORIES } from "../modules/knowledge/model.js";

const preprocessSourceType = (val) => {
  if (typeof val !== "string") return val;
  const u = val.toUpperCase();
  if (u === "REGULATION") return "OFFICIAL_REGULATION";
  if (u === "GOVERNMENT") return "GOVERNMENT_PUBLICATION";
  if (u === "STANDARDS") return "STANDARDS_ORGANIZATION";
  if (u === "ACADEMIC") return "ACADEMIC_RESEARCH";
  if (u === "OTHER") return "OTHER_VERIFIABLE_SOURCE";
  return u;
};

const preprocessContentType = (val) => {
  if (typeof val !== "string") return val;
  const u = val.toUpperCase();
  if (u === "GUIDE") return "STEP_BY_STEP_GUIDE";
  if (u === "ARTICLE") return "EDUCATIONAL_ARTICLE";
  return u;
};

const sourceItemSchema = z.object({
  sourceType: z.preprocess(preprocessSourceType, z.enum(Object.values(SOURCE_TYPES), {
    errorMap: () => ({ message: "Invalid source type." }),
  })),
  name: z.string().trim().min(2, "Source name is required."),
  url: z.string().trim().url("Source URL must be a valid URL."),
  documentTitle: z.string().trim().optional().nullable(),
  publicationDate: z
    .string()
    .datetime({ message: "Invalid publication date format." })
    .or(z.date())
    .optional()
    .nullable(),
  description: z.string().trim().optional().nullable(),
});

export const createSubmissionSchema = z.object({
  title: z
    .string({ required_error: "Title is required." })
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(200, "Title must not exceed 200 characters."),

  content: z
    .string({ required_error: "Content is required." })
    .trim()
    .min(20, "Content must be at least 20 characters."),

  summary: z
    .string({ required_error: "Summary is required." })
    .trim()
    .min(10, "Summary must be at least 10 characters.")
    .max(600, "Summary must not exceed 600 characters."),

  contentType: z.preprocess(preprocessContentType, z.enum(Object.values(CONTENT_TYPES), {
    errorMap: () => ({ message: "Invalid content type." }),
  })),

  category: z.enum(Object.values(KNOWLEDGE_CATEGORIES), {
    errorMap: () => ({ message: "Invalid category." }),
  }),

  tags: z.array(z.string().trim()).optional().default([]),

  sources: z
    .array(sourceItemSchema)
    .min(1, "At least one verifiable source is required."),
});

export const updateSubmissionSchema = z
  .object({
    title: z.string().trim().min(3).max(200).optional(),
    content: z.string().trim().min(20).optional(),
    summary: z.string().trim().min(10).max(600).optional(),
    contentType: z.preprocess(preprocessContentType, z.enum(Object.values(CONTENT_TYPES))).optional(),
    category: z.enum(Object.values(KNOWLEDGE_CATEGORIES)).optional(),
    tags: z.array(z.string().trim()).optional(),
    sources: z.array(sourceItemSchema).min(1).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update the submission.",
  });

export const reviewSubmissionSchema = z.object({
  adminNotes: z
    .string()
    .trim()
    .max(1000, "Notes cannot exceed 1000 characters.")
    .optional(),
});
