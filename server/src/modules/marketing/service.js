import {
  Milestone,
  TeamMember,
  Credential,
  ServiceItem,
  TutorialVideo,
  FAQ,
  PressRelease,
  NewsItem,
  ContactSubmission,
  MarketingConfig,
} from "./model.js";
import { InsightSubmission } from "../../models/InsightSubmission.js";
import ApiError from "../../utils/ApiError.js";

// Helper to sanitize Mongoose docs
const sanitize = (doc) => {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

// ── Default Config Values ──
const DEFAULT_HERO_CONFIG = {
  headline: "Next-Generation Textile Sustainability & Compliance Intelligence",
  tagline: "Of the professionals, for the professionals and by the professionals",
  introduction: "EasiTex empowers apparel brands, textile mills, and wet processing facilities to master ESPR compliance, automated Life Cycle Assessments, and Digital Product Passports.",
  primaryCtaText: "Start Assessment",
  primaryCtaRoute: "/compliance-assessment",
  secondaryCtaText: "Join Community",
  secondaryCtaRoute: "/community",
  bgImageUrl: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?q=80&w=1200",
  bgVideoUrl: "",
};

const DEFAULT_COMPANY_INFO = {
  introduction: "EasiTex is a professional sustainability platform for the textile industry, supporting companies in compliance, product lifecycle assessment, and action plan tracking.",
  tagline: "Of the professionals, for the professionals and by the professionals",
  mission: "Accelerate global textile circularity through verifiable data, regulatory intelligence, and expert community collaboration.",
  vision: "To become the global standard platform for textile environmental compliance and product transparency.",
  coreValues: ["Verifiable Rigor", "Industry Collaboration", "Actionable Intelligence", "Environmental Integrity"],
  founders: ["Jane Doe", "John Smith"],
  chiefMentor: "Dr. Sustainability Advisor",
  companyMilestonesSummary: "Over 5 years of industry-leading carbon modeling and regulatory support.",
  credentials: ["GOTS certified partner", "ISO 14040 aligned"],
  contactInformation: {
    email: "info@easitex.com",
    phone: "+1 (555) 019-2834",
    address: "100 Green Textile Blvd, Eco City",
  },
  whatsAppCommunityLink: "https://chat.whatsapp.com/example",
  linkedInLink: "https://linkedin.com/company/easitex",
};

const DEFAULT_CHIEF_MENTOR = {
  name: "Dr. Sustainability Advisor",
  designation: "Chief Sustainability Mentor",
  bio: "Senior Eco-design Strategist and former EU Commission Technical Advisor on Sustainable Textiles & ESPR.",
  profileImage: "",
  linkedinUrl: "https://linkedin.com/in/chief-mentor",
  credentials: ["PhD Environmental Science", "EU CEN/TC 248 Expert Member"],
  displayOrder: 1,
  isPublished: true,
};

const DEFAULT_SOCIAL_LINKS = {
  whatsAppCommunity: "https://chat.whatsapp.com/example",
  linkedIn: "https://linkedin.com/company/easitex",
  youtube: "https://youtube.com/c/easitex",
  website: "https://easitex.com",
};

const DEFAULT_PLATFORM_CONFIG = {
  appUrl: "http://localhost:3000",
  sustainabilityUrl: "http://localhost:3000/regulations",
  aiAssistantEnabled: true,
  communityEnabled: true,
};

const DEFAULT_LEGAL_PRIVACY = {
  title: "Privacy Policy",
  content: "EasiTex values your privacy. We store enterprise credentials securely and never sell operational data to third parties.",
  lastUpdated: new Date().toISOString(),
};

const DEFAULT_LEGAL_TERMS = {
  title: "Terms of Service",
  content: "By using the EasiTex platform and marketing portal, you agree to comply with our platform usage guidelines.",
  lastUpdated: new Date().toISOString(),
};

export const marketingService = {
  // ─────────────────────────────────────────────────
  //  Config Services (Hero, Company Info, Chief Mentor, Social Links, Legal, Platform)
  // ─────────────────────────────────────────────────

  async getConfig(key, defaultValue) {
    const doc = await MarketingConfig.findOne({ key }).lean();
    if (!doc) {
      return defaultValue;
    }
    return doc.value;
  },

  async updateConfig(key, value) {
    const doc = await MarketingConfig.findOneAndUpdate(
      { key },
      { $set: { value } },
      { new: true, upsert: true }
    );
    return doc.value;
  },

  async getHeroConfig() {
    return this.getConfig("HERO_CONFIG", DEFAULT_HERO_CONFIG);
  },

  async updateHeroConfig(value) {
    return this.updateConfig("HERO_CONFIG", value);
  },

  async getCompanyInfo() {
    return this.getConfig("COMPANY_INFO", DEFAULT_COMPANY_INFO);
  },

  async updateCompanyInfo(value) {
    return this.updateConfig("COMPANY_INFO", value);
  },

  async getChiefMentor() {
    return this.getConfig("CHIEF_MENTOR", DEFAULT_CHIEF_MENTOR);
  },

  async updateChiefMentor(value) {
    return this.updateConfig("CHIEF_MENTOR", value);
  },

  async getSocialLinks() {
    return this.getConfig("SOCIAL_LINKS", DEFAULT_SOCIAL_LINKS);
  },

  async updateSocialLinks(value) {
    return this.updateConfig("SOCIAL_LINKS", value);
  },

  async getPlatformConfig() {
    return this.getConfig("PLATFORM_CONFIG", DEFAULT_PLATFORM_CONFIG);
  },

  async updatePlatformConfig(value) {
    return this.updateConfig("PLATFORM_CONFIG", value);
  },

  async getLegalPage(pageKey) {
    const key = `LEGAL_${pageKey.toUpperCase()}`;
    const def = pageKey.toLowerCase() === "terms" ? DEFAULT_LEGAL_TERMS : DEFAULT_LEGAL_PRIVACY;
    return this.getConfig(key, def);
  },

  async updateLegalPage(pageKey, value) {
    const key = `LEGAL_${pageKey.toUpperCase()}`;
    return this.updateConfig(key, value);
  },

  // ─────────────────────────────────────────────────
  //  Milestones
  // ─────────────────────────────────────────────────

  async getPublicMilestones() {
    const list = await Milestone.find({ isPublished: true }).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async getAdminMilestones() {
    const list = await Milestone.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async createMilestone(data) {
    const doc = await Milestone.create(data);
    return sanitize(doc);
  },

  async updateMilestone(id, data) {
    const doc = await Milestone.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new ApiError(404, "Milestone not found.");
    return sanitize(doc);
  },

  async deleteMilestone(id) {
    const doc = await Milestone.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, "Milestone not found.");
  },

  // ─────────────────────────────────────────────────
  //  Founders & Team
  // ─────────────────────────────────────────────────

  async getPublicTeam() {
    const list = await TeamMember.find({ isPublished: true }).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async getAdminTeam() {
    const list = await TeamMember.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async createTeamMember(data) {
    const doc = await TeamMember.create(data);
    return sanitize(doc);
  },

  async updateTeamMember(id, data) {
    const doc = await TeamMember.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new ApiError(404, "Team member / founder not found.");
    return sanitize(doc);
  },

  async deleteTeamMember(id) {
    const doc = await TeamMember.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, "Team member / founder not found.");
  },

  // ─────────────────────────────────────────────────
  //  Credentials
  // ─────────────────────────────────────────────────

  async getPublicCredentials() {
    const list = await Credential.find({ isPublished: true }).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async getAdminCredentials() {
    const list = await Credential.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async createCredential(data) {
    const doc = await Credential.create(data);
    return sanitize(doc);
  },

  async updateCredential(id, data) {
    const doc = await Credential.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new ApiError(404, "Credential not found.");
    return sanitize(doc);
  },

  async deleteCredential(id) {
    const doc = await Credential.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, "Credential not found.");
  },

  // ─────────────────────────────────────────────────
  //  Services
  // ─────────────────────────────────────────────────

  async getPublicServices(category) {
    const filter = { isPublished: true };
    if (category) filter.category = category.toUpperCase();
    const list = await ServiceItem.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async getAdminServices() {
    const list = await ServiceItem.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async createService(data) {
    const doc = await ServiceItem.create(data);
    return sanitize(doc);
  },

  async updateService(id, data) {
    const doc = await ServiceItem.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new ApiError(404, "Service item not found.");
    return sanitize(doc);
  },

  async deleteService(id) {
    const doc = await ServiceItem.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, "Service item not found.");
  },

  // ─────────────────────────────────────────────────
  //  Tutorial Videos
  // ─────────────────────────────────────────────────

  async getPublicTutorials() {
    const list = await TutorialVideo.find({ isPublished: true }).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async getAdminTutorials() {
    const list = await TutorialVideo.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async createTutorialVideo(data) {
    const doc = await TutorialVideo.create(data);
    return sanitize(doc);
  },

  async updateTutorialVideo(id, data) {
    const doc = await TutorialVideo.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new ApiError(404, "Tutorial video not found.");
    return sanitize(doc);
  },

  async deleteTutorialVideo(id) {
    const doc = await TutorialVideo.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, "Tutorial video not found.");
  },

  // ─────────────────────────────────────────────────
  //  FAQs
  // ─────────────────────────────────────────────────

  async getPublicFaqs() {
    const list = await FAQ.find({ isPublished: true }).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async getAdminFaqs() {
    const list = await FAQ.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return list.map(sanitize);
  },

  async createFaq(data) {
    const doc = await FAQ.create(data);
    return sanitize(doc);
  },

  async updateFaq(id, data) {
    const doc = await FAQ.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new ApiError(404, "FAQ not found.");
    return sanitize(doc);
  },

  async deleteFaq(id) {
    const doc = await FAQ.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, "FAQ not found.");
  },

  // ─────────────────────────────────────────────────
  //  Press Releases
  // ─────────────────────────────────────────────────

  async getPublicPressReleases() {
    const list = await PressRelease.find({ isPublished: true }).sort({ publicationDate: -1 }).lean();
    return list.map(sanitize);
  },

  async getPublicPressReleaseById(id) {
    const doc = await PressRelease.findOne({ _id: id, isPublished: true }).lean();
    if (!doc) throw new ApiError(404, "Press release not found.");
    return sanitize(doc);
  },

  async getAdminPressReleases() {
    const list = await PressRelease.find({}).sort({ publicationDate: -1 }).lean();
    return list.map(sanitize);
  },

  async createPressRelease(data) {
    const doc = await PressRelease.create(data);
    return sanitize(doc);
  },

  async updatePressRelease(id, data) {
    const doc = await PressRelease.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new ApiError(404, "Press release not found.");
    return sanitize(doc);
  },

  async deletePressRelease(id) {
    const doc = await PressRelease.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, "Press release not found.");
  },

  // ─────────────────────────────────────────────────
  //  News Items
  // ─────────────────────────────────────────────────

  async getPublicNews() {
    const list = await NewsItem.find({ isPublished: true }).sort({ publishedDate: -1 }).lean();
    return list.map(sanitize);
  },

  async getPublicNewsMostRead() {
    const list = await NewsItem.find({ isPublished: true }).sort({ viewCount: -1, publishedDate: -1 }).limit(10).lean();
    return list.map(sanitize);
  },

  async getPublicNewsById(id) {
    const doc = await NewsItem.findOne({ _id: id, isPublished: true }).lean();
    if (!doc) throw new ApiError(404, "News item not found.");
    return sanitize(doc);
  },

  async incrementNewsView(id) {
    const doc = await NewsItem.findOneAndUpdate(
      { _id: id, isPublished: true },
      { $inc: { viewCount: 1 } },
      { new: true }
    ).lean();
    if (!doc) throw new ApiError(404, "News item not found.");
    return sanitize(doc);
  },

  async getAdminNews() {
    const list = await NewsItem.find({}).sort({ publishedDate: -1 }).lean();
    return list.map(sanitize);
  },

  async createNewsItem(data) {
    const doc = await NewsItem.create(data);
    return sanitize(doc);
  },

  async updateNewsItem(id, data) {
    const doc = await NewsItem.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new ApiError(404, "News item not found.");
    return sanitize(doc);
  },

  async deleteNewsItem(id) {
    const doc = await NewsItem.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, "News item not found.");
  },

  // ─────────────────────────────────────────────────
  //  Contact Submissions
  // ─────────────────────────────────────────────────

  async createContactSubmission(data) {
    const doc = await ContactSubmission.create(data);
    return sanitize(doc);
  },

  async getAdminContactSubmissions() {
    const list = await ContactSubmission.find({}).sort({ createdAt: -1 }).lean();
    return list.map(sanitize);
  },

  async getContactSubmissionById(id) {
    const doc = await ContactSubmission.findById(id).lean();
    if (!doc) throw new ApiError(404, "Contact submission not found.");
    return sanitize(doc);
  },

  async updateContactSubmissionStatus(id, { status, adminNotes }) {
    const update = { status };
    if (adminNotes !== undefined) {
      update.adminNotes = adminNotes;
    }
    const doc = await ContactSubmission.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true }
    );
    if (!doc) throw new ApiError(404, "Contact submission not found.");
    return sanitize(doc);
  },

  async deleteContactSubmission(id) {
    const doc = await ContactSubmission.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, "Contact submission not found.");
  },

  async generateFaqDraft({ topic, category }) {
    const defaultTopic = topic || "Textile ESPR Compliance & Life Cycle Assessment";
    const defaultCategory = category || "COMPLIANCE";
    return {
      question: `What are the key ${defaultTopic} requirements for EU textile market access under EasiTex guidance?`,
      answer: `Under the Ecodesign for Sustainable Products Regulation (ESPR) and EU Strategy for Sustainable Textiles, manufacturers must provide verifiable fiber composition data, calculate carbon & water footprint via ISO 14040 aligned LCA, and embed Digital Product Passports (DPP) before placing products on the EU market.`,
      category: defaultCategory,
      isPublished: false,
    };
  },

  // ─────────────────────────────────────────────────
  //  Consolidated Home Configuration API
  // ─────────────────────────────────────────────────

  async getPublicHome() {
    const [
      hero,
      company,
      mentor,
      socialLinks,
      milestones,
      founders,
      credentials,
      services,
      tutorials,
      faqs,
      mostReadNews,
      featuredInsights,
    ] = await Promise.all([
      this.getHeroConfig(),
      this.getCompanyInfo(),
      this.getChiefMentor(),
      this.getSocialLinks(),
      this.getPublicMilestones(),
      this.getPublicTeam(),
      this.getPublicCredentials(),
      this.getPublicServices(),
      this.getPublicTutorials(),
      this.getPublicFaqs(),
      this.getPublicNewsMostRead(),
      InsightSubmission.find({ status: "APPROVED" })
        .sort({ updatedAt: -1 })
        .limit(6)
        .select("title summary category contentType updatedAt sources")
        .lean(),
    ]);

    return {
      hero,
      company,
      chiefMentor: mentor,
      socialLinks,
      milestones: milestones.slice(0, 6),
      founders: founders.slice(0, 6),
      credentials: credentials.slice(0, 6),
      services: services.slice(0, 8),
      tutorials: tutorials.slice(0, 6),
      faqs: faqs.slice(0, 10),
      mostReadNews: mostReadNews.slice(0, 5),
      featuredInsights: featuredInsights || [],
    };
  },
};
