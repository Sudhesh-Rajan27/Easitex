import { create } from "zustand";
import type {
  KnowledgeArticle,
  KnowledgeCategory,
  KnowledgeContentType,
  ListArticlesParams,
} from "../services/knowledgeService";
import { knowledgeService } from "../services/knowledgeService";

interface KnowledgeState {
  // Lists & data
  articles: KnowledgeArticle[];
  featuredArticle: KnowledgeArticle | null;
  activeArticle: KnowledgeArticle | null;
  relatedArticles: Omit<KnowledgeArticle, "content">[];

  // Pagination
  currentPage: number;
  limit: number;
  totalPages: number;
  totalArticles: number;

  // Filters & query
  searchQuery: string;
  selectedCategory: KnowledgeCategory | "ALL";
  selectedContentType: KnowledgeContentType | "ALL";
  sortOption: "newest" | "oldest" | "title";

  // Loading & Error States
  isListLoading: boolean;
  isDetailLoading: boolean;
  isRelatedLoading: boolean;
  error: string | null;

  // Actions
  fetchArticles: () => Promise<void>;
  fetchArticleBySlug: (slug: string) => Promise<void>;
  fetchRelatedArticles: (id: string) => Promise<void>;
  setFilters: (filters: Partial<{
    page: number;
    search: string;
    category: KnowledgeCategory | "ALL";
    contentType: KnowledgeContentType | "ALL";
    sort: "newest" | "oldest" | "title";
  }>) => void;
  clearFilters: () => void;
  clearError: () => void;
}

export const useKnowledgeStore = create<KnowledgeState>((set, get) => ({
  // Initial state
  articles: [],
  featuredArticle: null,
  activeArticle: null,
  relatedArticles: [],

  currentPage: 1,
  limit: 12,
  totalPages: 1,
  totalArticles: 0,

  searchQuery: "",
  selectedCategory: "ALL",
  selectedContentType: "ALL",
  sortOption: "newest",

  isListLoading: false,
  isDetailLoading: false,
  isRelatedLoading: false,
  error: null,

  // Actions
  fetchArticles: async () => {
    set({ isListLoading: true, error: null });
    try {
      const {
        currentPage,
        limit,
        searchQuery,
        selectedCategory,
        selectedContentType,
        sortOption,
      } = get();

      const params: ListArticlesParams = {
        page: currentPage,
        limit,
        sort: sortOption,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery;
      }
      if (selectedCategory !== "ALL") {
        params.category = selectedCategory;
      }
      if (selectedContentType !== "ALL") {
        params.contentType = selectedContentType;
      }

      const response = await knowledgeService.listArticles(params);

      // Deterministically select the first article returned as the featured article
      // when no query filters are applied on page 1, or just the first item in the array.
      const hasNoFilters = !searchQuery && selectedCategory === "ALL" && selectedContentType === "ALL";
      const featured = (hasNoFilters && response.data.length > 0) ? response.data[0] : null;

      // If there is a featured article, filter it out from the grid view for page 1 so it's not duplicated
      let gridArticles = response.data;
      if (featured && currentPage === 1) {
        gridArticles = response.data.filter((a) => a._id !== featured._id);
      }

      set({
        articles: gridArticles,
        featuredArticle: featured,
        totalArticles: response.pagination.total,
        totalPages: response.pagination.totalPages,
        isListLoading: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Unable to load knowledge resources. Please try again.",
        isListLoading: false,
      });
    }
  },

  fetchArticleBySlug: async (slug) => {
    set({ isDetailLoading: true, activeArticle: null, error: null });
    try {
      const response = await knowledgeService.getArticleBySlug(slug);
      set({
        activeArticle: response.data,
        isDetailLoading: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Unable to load this resource. Please try again.",
        isDetailLoading: false,
      });
    }
  },

  fetchRelatedArticles: async (id) => {
    set({ isRelatedLoading: true, relatedArticles: [], error: null });
    try {
      const response = await knowledgeService.getRelatedArticles(id);
      set({
        relatedArticles: response.data,
        isRelatedLoading: false,
      });
    } catch (err: any) {
      // Related errors should not break the main article view, so just log or set silently
      set({
        isRelatedLoading: false,
      });
    }
  },

  setFilters: (filters) => {
    const updates: Partial<KnowledgeState> = {};
    
    if (filters.page !== undefined) updates.currentPage = filters.page;
    if (filters.search !== undefined) {
      updates.searchQuery = filters.search;
      updates.currentPage = 1; // reset page to 1 on new search
    }
    if (filters.category !== undefined) {
      updates.selectedCategory = filters.category;
      updates.currentPage = 1; // reset page to 1 on category change
    }
    if (filters.contentType !== undefined) {
      updates.selectedContentType = filters.contentType;
      updates.currentPage = 1; // reset page to 1 on type change
    }
    if (filters.sort !== undefined) {
      updates.sortOption = filters.sort;
      updates.currentPage = 1;
    }

    set(updates);
    get().fetchArticles();
  },

  clearFilters: () => {
    set({
      currentPage: 1,
      searchQuery: "",
      selectedCategory: "ALL",
      selectedContentType: "ALL",
      sortOption: "newest",
    });
    get().fetchArticles();
  },

  clearError: () => set({ error: null }),
}));
