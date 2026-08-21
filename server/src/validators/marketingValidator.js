import { z } from "zod";

export const milestoneSchema = z.object({
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  date: z.string().min(1, "Date/year is required."),
  image: z.string().optional().default(""),
  order: z.number().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const teamMemberSchema = z.object({
  name: z.string().min(1, "Name is required."),
  designation: z.string().min(1, "Designation is required."),
  bio: z.string().optional().default(""),
  shortBio: z.string().optional().default(""),
  fullBio: z.string().optional().default(""),
  image: z.string().optional().default(""),
  profileImage: z.string().optional().default(""),
  linkedIn: z.string().optional().default(""),
  linkedinUrl: z.string().optional().default(""),
  credentials: z.array(z.string()).optional().default([]),
  order: z.number().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const credentialSchema = z.object({
  title: z.string().min(1, "Credential title is required."),
  description: z.string().optional().default(""),
  organization: z.string().min(1, "Issuing organization is required."),
  credentialType: z.string().optional().default("CERTIFICATION"),
  imageDocument: z.string().optional().default(""),
  audioUrl: z.string().optional().default(""),
  externalVerificationUrl: z.string().optional().default(""),
  verificationStatus: z.enum(["SELF_DECLARED", "VERIFIED", "THIRD_PARTY_AUDITED"]).optional().default("VERIFIED"),
  order: z.number().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const serviceSchema = z.object({
  title: z.string().min(1, "Service title is required."),
  slug: z.string().min(1, "Slug is required."),
  category: z.enum(["COMPLIANCE", "SUSTAINABILITY", "LCA", "DPP", "PPWR", "CONSULTING", "AI", "COMMUNITY"]).optional().default("SUSTAINABILITY"),
  shortDescription: z.string().min(1, "Short description is required."),
  description: z.string().optional().default(""),
  icon: z.string().optional().default(""),
  image: z.string().optional().default(""),
  features: z.array(z.string()).optional().default([]),
  ctaText: z.string().optional().default("Explore Solution"),
  ctaRoute: z.string().optional().default("/contact"),
  order: z.number().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const tutorialVideoSchema = z.object({
  title: z.string().min(1, "Title is required."),
  description: z.string().optional().default(""),
  youtubeUrl: z.string().min(1, "YouTube URL is required."),
  youtubeVideoId: z.string().min(1, "YouTube Video ID is required."),
  thumbnailUrl: z.string().optional().default(""),
  category: z.string().optional().default("GENERAL"),
  duration: z.string().optional().default(""),
  order: z.number().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const faqSchema = z.object({
  question: z.string().min(1, "Question is required."),
  answer: z.string().min(1, "Answer is required."),
  category: z.string().optional().default("GENERAL"),
  order: z.number().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const pressReleaseSchema = z.object({
  title: z.string().min(1, "Title is required."),
  summary: z.string().optional().default(""),
  content: z.string().min(1, "Content is required."),
  publicationDate: z
    .string()
    .optional()
    .transform((val) => (val ? new Date(val) : undefined)),
  coverImage: z.string().optional().default(""),
  externalUrl: z.string().optional().default(""),
  isPublished: z.boolean().optional().default(true),
});

export const newsItemSchema = z.object({
  title: z.string().min(1, "Title is required."),
  summary: z.string().optional().default(""),
  aiSummary: z.string().optional().default(""),
  sourceName: z.string().min(1, "News source name is required."),
  sourceUrl: z.string().url("Valid source URL is required."),
  image: z.string().optional().default(""),
  publishedDate: z
    .string()
    .optional()
    .transform((val) => (val ? new Date(val) : undefined)),
  category: z.string().optional().default("GENERAL"),
  isFeatured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
  viewCount: z.number().optional().default(0),
});

export const contactSubmissionSchema = z.object({
  name: z.string().min(1, "Name is required."),
  email: z.string().email("Invalid email address."),
  phone: z.string().optional().default(""),
  organization: z.string().optional().default(""),
  subject: z.string().optional().default(""),
  message: z.string().min(1, "Message is required."),
  serviceInterest: z.string().optional().default(""),
});

export const contactStatusUpdateSchema = z.object({
  status: z.enum(["NEW", "READ", "CONTACTED", "IN_PROGRESS", "RESOLVED", "ARCHIVED"], {
    errorMap: () => ({ message: "Status must be NEW, READ, CONTACTED, IN_PROGRESS, RESOLVED, or ARCHIVED." }),
  }),
  adminNotes: z.string().optional(),
});

export const heroConfigUpdateSchema = z.object({
  headline: z.string().min(1, "Headline is required."),
  tagline: z.string().min(1, "Tagline is required."),
  introduction: z.string().min(1, "Introduction is required."),
  primaryCtaText: z.string().optional().default("Explore Platform"),
  primaryCtaRoute: z.string().optional().default("/compliance-assessment"),
  secondaryCtaText: z.string().optional().default("Join Community"),
  secondaryCtaRoute: z.string().optional().default("/community"),
  bgImageUrl: z.string().optional().default(""),
  bgVideoUrl: z.string().optional().default(""),
});

export const companyInfoUpdateSchema = z.object({
  introduction: z.string().min(1, "Company introduction is required."),
  tagline: z.string().min(1, "Tagline is required."),
  mission: z.string().optional().default(""),
  vision: z.string().optional().default(""),
  coreValues: z.array(z.string()).optional().default([]),
  founders: z.array(z.string()).optional().default([]),
  chiefMentor: z.string().optional().default(""),
  companyMilestonesSummary: z.string().optional().default(""),
  credentials: z.array(z.string()).optional().default([]),
  contactInformation: z
    .object({
      email: z.string().email("Invalid email address.").optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
    })
    .optional(),
  whatsAppCommunityLink: z.string().optional().default(""),
  linkedInLink: z.string().optional().default(""),
});

export const chiefMentorUpdateSchema = z.object({
  name: z.string().min(1, "Name is required."),
  designation: z.string().min(1, "Designation is required."),
  bio: z.string().min(1, "Bio is required."),
  profileImage: z.string().optional().default(""),
  linkedinUrl: z.string().optional().default(""),
  credentials: z.array(z.string()).optional().default([]),
  displayOrder: z.number().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const socialLinksUpdateSchema = z.object({
  whatsAppCommunity: z.string().optional().default(""),
  linkedIn: z.string().optional().default(""),
  youtube: z.string().optional().default(""),
  website: z.string().optional().default(""),
});

export const platformConfigUpdateSchema = z.object({
  appUrl: z.string().min(1, "App URL is required."),
  sustainabilityUrl: z.string().optional().default(""),
  aiAssistantEnabled: z.boolean().optional().default(true),
  communityEnabled: z.boolean().optional().default(true),
});

export const legalPageUpdateSchema = z.object({
  title: z.string().min(1, "Title is required."),
  content: z.string().min(1, "Content is required."),
  lastUpdated: z.string().optional(),
});
