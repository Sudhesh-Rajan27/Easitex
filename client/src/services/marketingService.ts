import { api } from "./api";

// ── Types ──

export interface HeroConfig {
  headline: string;
  tagline: string;
  introduction: string;
  primaryCtaText: string;
  primaryCtaRoute: string;
  secondaryCtaText: string;
  secondaryCtaRoute: string;
  bgImageUrl: string;
  bgVideoUrl: string;
}

export interface Milestone {
  _id: string;
  title: string;
  description: string;
  date: string;
  image: string;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  _id: string;
  name: string;
  designation: string;
  bio: string;
  shortBio?: string;
  fullBio?: string;
  image: string;
  profileImage?: string;
  linkedIn: string;
  linkedinUrl?: string;
  credentials: string[];
  order: number;
  isPublished: boolean;
}

export interface ChiefMentor {
  name: string;
  designation: string;
  bio: string;
  profileImage: string;
  linkedinUrl: string;
  credentials: string[];
  displayOrder: number;
  isPublished: boolean;
}

export interface Credential {
  _id: string;
  title: string;
  description: string;
  organization: string;
  credentialType: string;
  imageDocument: string;
  audioUrl?: string;
  externalVerificationUrl: string;
  verificationStatus: "SELF_DECLARED" | "VERIFIED" | "THIRD_PARTY_AUDITED";
  order: number;
  isPublished: boolean;
}

export interface ServiceItem {
  _id: string;
  title: string;
  slug: string;
  category: "COMPLIANCE" | "SUSTAINABILITY" | "LCA" | "DPP" | "PPWR" | "CONSULTING" | "AI" | "COMMUNITY";
  shortDescription: string;
  description: string;
  icon: string;
  image: string;
  features: string[];
  ctaText: string;
  ctaRoute: string;
  order: number;
  isPublished: boolean;
}

export interface TutorialVideo {
  _id: string;
  title: string;
  description: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  thumbnailUrl: string;
  category: string;
  duration: string;
  order: number;
  isPublished: boolean;
}

export interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  isPublished: boolean;
}

export interface PressRelease {
  _id: string;
  title: string;
  summary: string;
  content: string;
  publicationDate: string;
  coverImage: string;
  externalUrl: string;
  isPublished: boolean;
}

export interface NewsItem {
  _id: string;
  title: string;
  summary: string;
  aiSummary?: string;
  sourceName: string;
  sourceUrl: string;
  image: string;
  publishedDate: string;
  category: string;
  isFeatured: boolean;
  isPublished: boolean;
  viewCount: number;
}

export interface ContactSubmission {
  _id: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  subject: string;
  message: string;
  serviceInterest?: string;
  status: "NEW" | "IN_PROGRESS" | "RESOLVED";
  adminNotes?: string;
  createdAt: string;
}

export interface CompanyInfo {
  introduction: string;
  tagline: string;
  mission?: string;
  vision?: string;
  coreValues?: string[];
  founders: string[];
  chiefMentor: string;
  companyMilestonesSummary: string;
  credentials: string[];
  contactInformation?: {
    email?: string;
    phone?: string;
    address?: string;
  };
  whatsAppCommunityLink: string;
  linkedInLink: string;
}

export interface SocialLinks {
  whatsAppCommunity: string;
  linkedIn: string;
  youtube: string;
  website: string;
}

export interface PlatformConfig {
  appUrl: string;
  sustainabilityUrl: string;
  aiAssistantEnabled: boolean;
  communityEnabled: boolean;
}

export interface LegalPage {
  title: string;
  content: string;
  lastUpdated?: string;
}

export interface PublicHomeData {
  hero: HeroConfig;
  company: CompanyInfo;
  chiefMentor: ChiefMentor;
  socialLinks: SocialLinks;
  milestones: Milestone[];
  founders: TeamMember[];
  credentials: Credential[];
  services: ServiceItem[];
  tutorials: TutorialVideo[];
  faqs: FAQ[];
  mostReadNews: NewsItem[];
  featuredInsights: any[];
}

// ── Service Endpoints ──

export const marketingService = {
  // ─────────────────────────────────────────────────
  //  Public APIs
  // ─────────────────────────────────────────────────

  async getPublicHome(): Promise<PublicHomeData> {
    const res = await api.get("/public/home");
    return res.data.data;
  },

  async getPublicHero(): Promise<HeroConfig> {
    const res = await api.get("/public/hero");
    return res.data.data;
  },

  async getPublicCompanyInfo(): Promise<CompanyInfo> {
    const res = await api.get("/public/company");
    return res.data.data;
  },

  async getPublicChiefMentor(): Promise<ChiefMentor> {
    const res = await api.get("/public/mentor");
    return res.data.data;
  },

  async getPublicMilestones(): Promise<Milestone[]> {
    const res = await api.get("/public/milestones");
    return res.data.data;
  },

  async getPublicTeam(): Promise<TeamMember[]> {
    const res = await api.get("/public/founders");
    return res.data.data;
  },

  async getPublicCredentials(): Promise<Credential[]> {
    const res = await api.get("/public/credentials");
    return res.data.data;
  },

  async getPublicServices(category?: string): Promise<ServiceItem[]> {
    const res = await api.get("/public/services", { params: { category } });
    return res.data.data;
  },

  async getPublicTutorials(): Promise<TutorialVideo[]> {
    const res = await api.get("/public/tutorials");
    return res.data.data;
  },

  async getPublicFaqs(): Promise<FAQ[]> {
    const res = await api.get("/public/faqs");
    return res.data.data;
  },

  async getPublicPressReleases(): Promise<PressRelease[]> {
    const res = await api.get("/public/press-releases");
    return res.data.data;
  },

  async getPublicPressReleaseById(id: string): Promise<PressRelease> {
    const res = await api.get(`/public/press-releases/${id}`);
    return res.data.data;
  },

  async getPublicNews(): Promise<NewsItem[]> {
    const res = await api.get("/public/news");
    return res.data.data;
  },

  async getPublicNewsMostRead(): Promise<NewsItem[]> {
    const res = await api.get("/public/news/most-read");
    return res.data.data;
  },

  async getPublicNewsById(id: string): Promise<NewsItem> {
    const res = await api.get(`/public/news/${id}`);
    return res.data.data;
  },

  async incrementNewsView(id: string): Promise<NewsItem> {
    const res = await api.post(`/public/news/${id}/view`);
    return res.data.data;
  },

  async submitContactForm(payload: {
    name: string;
    email: string;
    phone?: string;
    organization?: string;
    subject?: string;
    message: string;
    serviceInterest?: string;
  }): Promise<ContactSubmission> {
    const res = await api.post("/public/contact", payload);
    return res.data.data;
  },

  async getPublicSocialLinks(): Promise<SocialLinks> {
    const res = await api.get("/public/social-links");
    return res.data.data;
  },

  async getPublicPlatformConfig(): Promise<PlatformConfig> {
    const res = await api.get("/public/platform");
    return res.data.data;
  },

  async getPublicLegalPage(pageKey: string): Promise<LegalPage> {
    const res = await api.get(`/public/legal/${pageKey}`);
    return res.data.data;
  },

  // ─────────────────────────────────────────────────
  //  Admin APIs
  // ─────────────────────────────────────────────────

  async updateHero(payload: HeroConfig): Promise<HeroConfig> {
    const res = await api.put("/admin/hero", payload);
    return res.data.data;
  },

  async updateCompanyInfo(payload: CompanyInfo): Promise<CompanyInfo> {
    const res = await api.put("/admin/company", payload);
    return res.data.data;
  },

  async updateChiefMentor(payload: ChiefMentor): Promise<ChiefMentor> {
    const res = await api.put("/admin/mentor", payload);
    return res.data.data;
  },

  async updateSocialLinks(payload: SocialLinks): Promise<SocialLinks> {
    const res = await api.put("/admin/social-links", payload);
    return res.data.data;
  },

  async updatePlatformConfig(payload: PlatformConfig): Promise<PlatformConfig> {
    const res = await api.put("/admin/platform", payload);
    return res.data.data;
  },

  async updateLegalPage(pageKey: string, payload: LegalPage): Promise<LegalPage> {
    const res = await api.put(`/admin/legal/${pageKey}`, payload);
    return res.data.data;
  },
};
