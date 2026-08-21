import { z } from "zod";

export const createRequestSchema = z.object({
  professionalBackground: z
    .string({ required_error: "Professional background is required." })
    .trim()
    .min(10, "Professional background must be at least 10 characters."),

  organization: z
    .string({ required_error: "Organization name is required." })
    .trim()
    .min(2, "Organization name must be at least 2 characters."),

  areasOfExpertise: z
    .array(z.string().trim().min(1))
    .min(1, "At least one area of expertise is required."),

  reasonForContribution: z
    .string({ required_error: "Reason for contribution is required." })
    .trim()
    .min(10, "Reason for contribution must be at least 10 characters."),

  credentials: z
    .array(z.string().trim().min(1))
    .optional()
    .default([]),

  sourceOfCredibility: z
    .string({ required_error: "Source of credibility information is required." })
    .trim()
    .min(5, "Source of credibility must be at least 5 characters."),
});

export const reviewRequestSchema = z.object({
  adminNotes: z
    .string()
    .trim()
    .max(1000, "Notes cannot exceed 1000 characters.")
    .optional(),
});
