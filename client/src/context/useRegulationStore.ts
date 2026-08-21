import { create } from "zustand";
import type {
  Regulation,
  Jurisdiction,
  RegulationType,
  RegulatoryStatus,
  AffectedArea,
  Industry,
  ListRegulationsParams,
} from "../services/regulationService";
import { regulationService } from "../services/regulationService";

interface RegulationState {
  // Lists & data
  regulations: Regulation[];
  featuredRegulations: Regulation[];
  activeRegulation: Regulation | null;
  relatedRegulations: Omit<Regulation, "requirements" | "description" | "updates">[];

  // Pagination
  currentPage: number;
  limit: number;
  totalPages: number;
  totalRegulations: number;

  // Filters & query
  searchQuery: string;
  selectedJurisdiction: Jurisdiction | "ALL";
  selectedStatus: RegulatoryStatus | "ALL";
  selectedType: RegulationType | "ALL";
  selectedArea: AffectedArea | "ALL";
  selectedIndustry: Industry | "ALL";
  selectedTag: string;
  sortOption: "newest" | "oldest" | "title";

  // Loading & Error States
  isListLoading: boolean;
  isDetailLoading: boolean;
  isRelatedLoading: boolean;
  error: string | null;

  // Actions
  fetchRegulations: () => Promise<void>;
  fetchRegulationByCode: (code: string) => Promise<void>;
  fetchRelatedRegulations: (code: string) => Promise<void>;
  setFilters: (filters: Partial<{
    page: number;
    search: string;
    jurisdiction: Jurisdiction | "ALL";
    status: RegulatoryStatus | "ALL";
    type: RegulationType | "ALL";
    area: AffectedArea | "ALL";
    industry: Industry | "ALL";
    tag: string;
    sort: "newest" | "oldest" | "title";
  }>) => void;
  clearFilters: () => void;
  clearError: () => void;
}

export const useRegulationStore = create<RegulationState>((set, get) => ({
  // Initial state
  regulations: [],
  featuredRegulations: [],
  activeRegulation: null,
  relatedRegulations: [],

  currentPage: 1,
  limit: 12,
  totalPages: 1,
  totalRegulations: 0,

  searchQuery: "",
  selectedJurisdiction: "ALL",
  selectedStatus: "ALL",
  selectedType: "ALL",
  selectedArea: "ALL",
  selectedIndustry: "ALL",
  selectedTag: "",
  sortOption: "newest",

  isListLoading: false,
  isDetailLoading: false,
  isRelatedLoading: false,
  error: null,

  // Actions
  fetchRegulations: async () => {
    set({ isListLoading: true, error: null });
    try {
      const {
        currentPage,
        limit,
        searchQuery,
        selectedJurisdiction,
        selectedStatus,
        selectedType,
        selectedArea,
        selectedIndustry,
        selectedTag,
        sortOption,
      } = get();

      const params: ListRegulationsParams = {
        page: currentPage,
        limit,
        sort: sortOption,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery;
      }
      if (selectedJurisdiction !== "ALL") {
        params.jurisdiction = selectedJurisdiction;
      }
      if (selectedStatus !== "ALL") {
        params.regulatoryStatus = selectedStatus;
      }
      if (selectedType !== "ALL") {
        params.regulationType = selectedType;
      }
      if (selectedArea !== "ALL") {
        params.affectedArea = selectedArea;
      }
      if (selectedIndustry !== "ALL") {
        params.industry = selectedIndustry;
      }
      if (selectedTag.trim()) {
        params.tag = selectedTag;
      }

      const response = await regulationService.listRegulations(params);

      // Determine featured regulations.
      // We will feature key frameworks like PPWR, ESPR, and CSRD when present on page 1.
      const featuredCodes = ["EU-PPWR", "EU-2024-ESPR", "EU-2022-CSRD"];
      const featured = currentPage === 1 
        ? response.data.filter((r) => featuredCodes.includes(r.regulationCode))
        : [];

      // Sort featured regulations so PPWR is always first if present
      featured.sort((a, b) => {
        if (a.regulationCode === "EU-PPWR") return -1;
        if (b.regulationCode === "EU-PPWR") return 1;
        return 0;
      });

      set({
        regulations: response.data,
        featuredRegulations: featured,
        totalRegulations: response.pagination.total,
        totalPages: response.pagination.totalPages,
        isListLoading: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Unable to load regulations. Please try again.",
        isListLoading: false,
      });
    }
  },

  fetchRegulationByCode: async (code) => {
    set({ isDetailLoading: true, activeRegulation: null, error: null });
    try {
      const response = await regulationService.getRegulationByCode(code);
      set({
        activeRegulation: response.data,
        isDetailLoading: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Unable to load this regulation. Please try again.",
        isDetailLoading: false,
      });
    }
  },

  fetchRelatedRegulations: async (code) => {
    set({ isRelatedLoading: true, relatedRegulations: [], error: null });
    try {
      const response = await regulationService.getRelatedRegulations(code, 4);
      set({
        relatedRegulations: response.data,
        isRelatedLoading: false,
      });
    } catch (err: any) {
      set({
        isRelatedLoading: false,
      });
    }
  },

  setFilters: (filters) => {
    const updates: Partial<RegulationState> = {};

    if (filters.page !== undefined) updates.currentPage = filters.page;
    if (filters.search !== undefined) {
      updates.searchQuery = filters.search;
      updates.currentPage = 1;
    }
    if (filters.jurisdiction !== undefined) {
      updates.selectedJurisdiction = filters.jurisdiction;
      updates.currentPage = 1;
    }
    if (filters.status !== undefined) {
      updates.selectedStatus = filters.status;
      updates.currentPage = 1;
    }
    if (filters.type !== undefined) {
      updates.selectedType = filters.type;
      updates.currentPage = 1;
    }
    if (filters.area !== undefined) {
      updates.selectedArea = filters.area;
      updates.currentPage = 1;
    }
    if (filters.industry !== undefined) {
      updates.selectedIndustry = filters.industry;
      updates.currentPage = 1;
    }
    if (filters.tag !== undefined) {
      updates.selectedTag = filters.tag;
      updates.currentPage = 1;
    }
    if (filters.sort !== undefined) {
      updates.sortOption = filters.sort;
      updates.currentPage = 1;
    }

    set(updates);
    get().fetchRegulations();
  },

  clearFilters: () => {
    set({
      currentPage: 1,
      searchQuery: "",
      selectedJurisdiction: "ALL",
      selectedStatus: "ALL",
      selectedType: "ALL",
      selectedArea: "ALL",
      selectedIndustry: "ALL",
      selectedTag: "",
      sortOption: "newest",
    });
    get().fetchRegulations();
  },

  clearError: () => set({ error: null }),
}));
