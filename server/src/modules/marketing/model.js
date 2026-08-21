import mongoose from "mongoose";

const { Schema, model } = mongoose;

// ── 1. Milestone Schema ──
const milestoneSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true }, // date/year
    image: { type: String, default: "", trim: true }, // image/icon URL or key
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// ── 2. TeamMember / Founder Schema ──
const teamMemberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    bio: { type: String, default: "", trim: true },
    shortBio: { type: String, default: "", trim: true },
    fullBio: { type: String, default: "", trim: true },
    image: { type: String, default: "", trim: true },
    profileImage: { type: String, default: "", trim: true },
    linkedIn: { type: String, default: "", trim: true },
    linkedinUrl: { type: String, default: "", trim: true },
    credentials: [{ type: String, trim: true }],
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// ── 3. Credential Schema ──
const credentialSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    organization: { type: String, required: true, trim: true },
    credentialType: { type: String, default: "CERTIFICATION", trim: true },
    imageDocument: { type: String, default: "", trim: true },
    audioUrl: { type: String, default: "", trim: true },
    externalVerificationUrl: { type: String, default: "", trim: true },
    verificationStatus: {
      type: String,
      enum: ["SELF_DECLARED", "VERIFIED", "THIRD_PARTY_AUDITED"],
      default: "VERIFIED",
      index: true,
    },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// ── 4. ServiceItem Schema ──
const serviceItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      enum: ["COMPLIANCE", "SUSTAINABILITY", "LCA", "DPP", "PPWR", "CONSULTING", "AI", "COMMUNITY"],
      default: "SUSTAINABILITY",
      index: true,
    },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    icon: { type: String, default: "", trim: true },
    image: { type: String, default: "", trim: true },
    features: [{ type: String, trim: true }],
    ctaText: { type: String, default: "Explore Solution", trim: true },
    ctaRoute: { type: String, default: "/contact", trim: true },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// ── 5. TutorialVideo Schema ──
const tutorialVideoSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    youtubeUrl: { type: String, required: true, trim: true },
    youtubeVideoId: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, default: "", trim: true },
    category: { type: String, default: "GENERAL", trim: true },
    duration: { type: String, default: "", trim: true },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// ── 6. FAQ Schema ──
const faqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    category: { type: String, default: "GENERAL", trim: true },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// ── 7. PressRelease Schema ──
const pressReleaseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    summary: { type: String, default: "", trim: true },
    content: { type: String, required: true, trim: true },
    publicationDate: { type: Date, default: Date.now, index: true },
    coverImage: { type: String, default: "", trim: true },
    externalUrl: { type: String, default: "", trim: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// ── 8. NewsItem Schema ──
const newsItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    summary: { type: String, default: "", trim: true },
    aiSummary: { type: String, default: "", trim: true },
    sourceName: { type: String, default: "", trim: true },
    sourceUrl: { type: String, default: "", trim: true },
    image: { type: String, default: "", trim: true },
    publishedDate: { type: Date, default: Date.now, index: true },
    category: { type: String, default: "GENERAL", trim: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    viewCount: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

// ── 9. ContactSubmission Schema ──
const contactSubmissionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true },
    organization: { type: String, default: "", trim: true },
    subject: { type: String, default: "", trim: true },
    message: { type: String, required: true, trim: true },
    serviceInterest: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["NEW", "IN_PROGRESS", "RESOLVED"],
      default: "NEW",
      index: true,
    },
    adminNotes: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

// ── 10. MarketingConfig Schema ──
const marketingConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true }, // e.g. HERO_CONFIG, COMPANY_INFO, CHIEF_MENTOR, SOCIAL_LINKS, LEGAL_PRIVACY, etc.
    value: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const Milestone = model("Milestone", milestoneSchema);
export const TeamMember = model("TeamMember", teamMemberSchema);
export const Credential = model("Credential", credentialSchema);
export const ServiceItem = model("ServiceItem", serviceItemSchema);
export const TutorialVideo = model("TutorialVideo", tutorialVideoSchema);
export const FAQ = model("FAQ", faqSchema);
export const PressRelease = model("PressRelease", pressReleaseSchema);
export const NewsItem = model("NewsItem", newsItemSchema);
export const ContactSubmission = model("ContactSubmission", contactSubmissionSchema);
export const MarketingConfig = model("MarketingConfig", marketingConfigSchema);
