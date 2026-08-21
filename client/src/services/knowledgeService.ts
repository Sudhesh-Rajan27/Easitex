import { api } from "./api";

// ── Constants & Enums ────────────────────────────────────────────────────────

export type KnowledgeContentType =
  | "EDUCATIONAL_ARTICLE"
  | "GUIDE"
  | "FAQ"
  | "GLOSSARY"
  | "CASE_STUDY"
  | "CHECKLIST";

export type KnowledgeCategory =
  | "SUSTAINABILITY"
  | "ESG"
  | "COMPLIANCE"
  | "REGULATIONS"
  | "LCA"
  | "DIGITAL_PRODUCT_PASSPORT"
  | "TEXTILE_CERTIFICATIONS"
  | "CIRCULAR_ECONOMY"
  | "SUPPLY_CHAIN"
  | "GENERAL";

export type ArticleStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type RagStatus = "PENDING" | "INDEXED" | "FAILED";

import type { SourceItem } from "./insightSubmissionService";

// ── Interfaces ───────────────────────────────────────────────────────────────

export interface ArticleAuthor {
  _id: string;
  fullName: string;
  email: string;
  role: string;
  profileImage?: string;
  canContribute?: boolean;
  contributorStatus?: string;
}

export interface KnowledgeArticle {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  contentType: KnowledgeContentType;
  category: KnowledgeCategory;
  tags: string[];
  coverImage: string | null;
  authorId: ArticleAuthor;
  sources?: SourceItem[];
  status: ArticleStatus;
  publishedAt: string | null;
  version: number;
  readingTime: number;
  ragStatus: RagStatus;
  ragUpdatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListArticlesParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: KnowledgeCategory;
  contentType?: KnowledgeContentType;
  sort?: "newest" | "oldest" | "title";
}

export interface ListArticlesResponse {
  success: boolean;
  message: string;
  data: KnowledgeArticle[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface SingleArticleResponse {
  success: boolean;
  message: string;
  data: KnowledgeArticle;
}

export interface RelatedArticlesResponse {
  success: boolean;
  message: string;
  data: Omit<KnowledgeArticle, "content">[];
}

// ── API Operations ───────────────────────────────────────────────────────────

export const knowledgeService = {
  /**
   * Fetch published articles with optional parameters.
   */
  listArticles: async (params?: ListArticlesParams): Promise<ListArticlesResponse> => {
    // Construct query parameters cleanly
    const queryParams: Record<string, string> = {};
    if (params) {
      if (params.page !== undefined) queryParams.page = params.page.toString();
      if (params.limit !== undefined) queryParams.limit = params.limit.toString();
      if (params.search !== undefined) queryParams.search = params.search.trim();
      if (params.category) queryParams.category = params.category;
      if (params.contentType) queryParams.contentType = params.contentType;
      if (params.sort) queryParams.sort = params.sort;
    }

    const { data } = await api.get<ListArticlesResponse>("/knowledge-hub/articles", {
      params: queryParams,
    });
    return data;
  },

  /**
   * Fetch a single published article by its slug.
   */
  getArticleBySlug: async (slug: string): Promise<SingleArticleResponse> => {
    const { data } = await api.get<SingleArticleResponse>(`/knowledge-hub/articles/${slug}`);
    return data;
  },

  /**
   * Fetch up to 4 related articles for a given article ID.
   */
  getRelatedArticles: async (id: string): Promise<RelatedArticlesResponse> => {
    const { data } = await api.get<RelatedArticlesResponse>(`/knowledge-hub/articles/${id}/related`);
    return data;
  },
};
