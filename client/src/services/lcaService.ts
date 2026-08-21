import { api } from "./api";

export interface RawMaterialInput {
  materialName: string;
  percentage: number;
  originCountry: string;
  transportDistance: number;
  transportMode: "Truck" | "Rail" | "Ship" | "Air";
}

export interface TransportStageInput {
  from: string;
  to: string;
  distance: number;
  transportMode: "Truck" | "Rail" | "Ship" | "Air";
}

export interface StageImpact {
  carbon: number;
  water: number;
  energy: number;
}

export interface LCAReportData {
  _id?: string;
  userId?: string;
  productName: string;
  productCategory: string;
  sku?: string | null;
  hsnCode?: string | null;

  functionalUnit: string;
  weight: number;
  unit: string;
  systemBoundary: "Cradle-to-Gate" | "Cradle-to-Grave" | "Gate-to-Gate";
  destinationCountry?: string | null;

  rawMaterials: RawMaterialInput[];
  postIndustrialT2T?: number;
  postConsumerT2T?: number;

  energySource: string;
  electricityConsumption: number;
  fuelConsumption: number;
  waterConsumption: number;
  chemicalUsage: string;
  wasteGenerated: number;
  recycledMaterialPercentage: number;

  transportation: TransportStageInput[];
  packagingMaterial: string;
  packagingWeight: number;
  packagingRecyclable: boolean;
  packagingRecycledContent: number;

  endOfLifeRecyclable: boolean;
  landfillPercentage: number;
  incinerationPercentage: number;
  recyclingPercentage: number;
  upcyclablePercentage?: number;
  repairabilityRating?: number;
  lifespanExtensionYears?: number;

  // Output Impact Results
  carbonFootprint: number;
  waterFootprint: number;
  energyConsumption: number;
  wasteGeneration: number;
  sustainabilityScore?: number;
  impactScore: "LOW" | "MEDIUM" | "HIGH";

  breakdown: {
    rawMaterials: StageImpact;
    manufacturing: StageImpact;
    transportation: StageImpact;
    packaging: StageImpact;
    endOfLife: StageImpact;
  };

  improvementOpportunities: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface LCASummaryMetrics {
  totalProducts: number;
  averageCarbonFootprint: number;
  averageWaterUsage: number;
  averageEnergyUsage?: number;
  averageImpactScore: "LOW" | "MEDIUM" | "HIGH";
}

export const lcaService = {
  async getMyLCAReports(): Promise<LCAReportData[]> {
    const res = await api.get("/lca");
    return res.data.data;
  },

  async getLCAReportById(id: string): Promise<LCAReportData> {
    const res = await api.get(`/lca/${id}`);
    return res.data.data;
  },

  async calculateLCA(data: Partial<LCAReportData>): Promise<LCAReportData> {
    const res = await api.post("/lca/calculate", data);
    return res.data.data;
  },

  async updateLCAReport(id: string, data: Partial<LCAReportData>): Promise<LCAReportData> {
    const res = await api.put(`/lca/${id}`, data);
    return res.data.data;
  },

  async deleteLCAReport(id: string): Promise<void> {
    await api.delete(`/lca/${id}`);
  },

  async compareLCAReports(ids: string[] = []): Promise<Partial<LCAReportData>[]> {
    const query = ids.length > 0 ? `?ids=${ids.join(",")}` : "";
    const res = await api.get(`/lca/compare${query}`);
    return res.data.data;
  },

  async getLCASummary(): Promise<LCASummaryMetrics> {
    const res = await api.get("/lca/summary");
    return res.data.data;
  },
};
