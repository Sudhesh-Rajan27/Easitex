import { api } from "./api";

// ── Types & Enums ────────────────────────────────────────────────────────────

export type Jurisdiction = "EU" | "USA" | "UK" | "GLOBAL" | "OTHER";

export type RegulationType = "REGULATION" | "DIRECTIVE" | "STANDARD" | "ACT" | "POLICY";

export type RegulatoryStatus = "PROPOSED" | "ACTIVE" | "UPCOMING" | "ARCHIVED";

export type PublicationStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type AffectedArea =
  | "PACKAGING"
  | "PRODUCT_DESIGN"
  | "RECYCLABILITY"
  | "WASTE_MANAGEMENT"
  | "MATERIALS"
  | "CARBON_EMISSIONS"
  | "ENERGY"
  | "WATER"
  | "SUPPLY_CHAIN"
  | "TRACEABILITY"
  | "DIGITAL_PRODUCT_PASSPORT"
  | "TEXTILE_CERTIFICATION"
  | "REPORTING";

export type Industry = "TEXTILE" | "GARMENTS" | "APPAREL" | "FOOTWEAR" | "GENERAL";

export interface RegulationSource {
  name?: string | null;
  url?: string | null;
  documentTitle?: string | null;
  legalIdentifier?: string | null;
}

export interface RegulationRequirement {
  title: string;
  description: string;
  category?: string | null;
  applicability?: string | null;
  mandatory?: boolean;
  status?: string | null;
}

export interface RegulationApplicability {
  industries?: string[];
  companyTypes?: string[];
  regions?: string[];
  productCategories?: string[];
  conditions?: string[];
}

export interface Regulation {
  _id: string;
  regulationCode: string;
  title: string;
  shortTitle: string | null;
  jurisdiction: Jurisdiction;
  region: string | null;
  category: string | null;
  scope: string | null;
  status: "In Force" | "Upcoming" | "Proposed" | "Guidance" | string;
  regulationType: RegulationType;
  summary: string;
  description: string;
  regulatoryStatus: RegulatoryStatus;
  publicationStatus: PublicationStatus;
  officialSource?: string | null;
  source: RegulationSource;
  requirements: RegulationRequirement[];
  applicability: RegulationApplicability;
  affectedAreas: AffectedArea[];
  industries: Industry[];
  tags: string[];
  coverImage: string | null;
  version: number;
  ragStatus: string;
  ragUpdatedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ListRegulationsParams {
  page?: number;
  limit?: number;
  search?: string;
  jurisdiction?: Jurisdiction;
  regulationType?: RegulationType;
  regulatoryStatus?: RegulatoryStatus;
  affectedArea?: AffectedArea;
  industry?: Industry;
  tag?: string;
  sort?: "newest" | "oldest" | "title";
}

export interface ListRegulationsResponse {
  success: boolean;
  message: string;
  data: Regulation[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SingleRegulationResponse {
  success: boolean;
  message: string;
  data: Regulation;
}

export interface RelatedRegulationsResponse {
  success: boolean;
  message: string;
  data: Omit<Regulation, "requirements" | "description" | "updates">[];
}

// ── API Operations ───────────────────────────────────────────────────────────

export const regulationService = {
  /**
   * Fetch published regulations with optional query params.
   */
  listRegulations: async (params?: ListRegulationsParams): Promise<ListRegulationsResponse> => {
    const queryParams: Record<string, string> = {};
    if (params) {
      if (params.page !== undefined) queryParams.page = params.page.toString();
      if (params.limit !== undefined) queryParams.limit = params.limit.toString();
      if (params.search !== undefined) queryParams.search = params.search.trim();
      if (params.jurisdiction) queryParams.jurisdiction = params.jurisdiction;
      if (params.regulationType) queryParams.regulationType = params.regulationType;
      if (params.regulatoryStatus) queryParams.regulatoryStatus = params.regulatoryStatus;
      if (params.affectedArea) queryParams.affectedArea = params.affectedArea;
      if (params.industry) queryParams.industry = params.industry;
      if (params.tag) queryParams.tag = params.tag;
      if (params.sort) queryParams.sort = params.sort;
    }

    const { data } = await api.get<ListRegulationsResponse>("/regulations", {
      params: queryParams,
    });
    return data;
  },

  /**
   * Fetch a single published regulation by its regulation code.
   */
  getRegulationByCode: async (code: string): Promise<SingleRegulationResponse> => {
    const { data } = await api.get<SingleRegulationResponse>(`/regulations/${code.toUpperCase()}`);
    return data;
  },

  /**
   * Fetch related published regulations for a given regulation code.
   */
  getRelatedRegulations: async (code: string, limit?: number): Promise<RelatedRegulationsResponse> => {
    const params: Record<string, string> = {};
    if (limit !== undefined) params.limit = limit.toString();

    const { data } = await api.get<RelatedRegulationsResponse>(`/regulations/${code.toUpperCase()}/related`, {
      params,
    });
    return data;
  },

  /**
   * Create a new regulation record (Admin).
   */
  createRegulation: async (payload: Partial<Regulation>): Promise<SingleRegulationResponse> => {
    const { data } = await api.post<SingleRegulationResponse>("/regulations", payload);
    return data;
  },

  /**
   * Update an existing regulation record by ID (Admin).
   */
  updateRegulation: async (id: string, payload: Partial<Regulation>): Promise<SingleRegulationResponse> => {
    const { data } = await api.put<SingleRegulationResponse>(`/regulations/${id}`, payload);
    return data;
  },

  /**
   * Delete a regulation record by ID (Admin).
   */
  deleteRegulation: async (id: string): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.delete<{ success: boolean; message: string }>(`/regulations/${id}`);
    return data;
  },
};
