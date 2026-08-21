import { api } from "./api";
import axios from "axios";

// ─── Types ─────────────────────────────────────────────────────────────────

export interface DPPMaterial {
  materialName: string;
  percentage: number;
  countryOfOrigin?: string;
  recycledContent?: number;
}

export interface DPPSupplier {
  supplierName: string;
  country: string;
  materialSupplied: string;
  certified: boolean;
  traceabilityLevel: "FULL" | "PARTIAL" | "UNKNOWN";
}

export interface DPPCertification {
  name: string;
  issuedBy: string;
  expiryDate?: string;
  status: "ACTIVE" | "EXPIRED" | "PENDING";
}

export interface SustainabilityMetrics {
  carbonFootprint: number;
  waterFootprint: number;
  energyConsumption: number;
  wasteGeneration: number;
  impactRating: "LOW" | "MEDIUM" | "HIGH";
}

export interface DPPPassport {
  _id: string;
  userId?: string;
  passportNumber: string;
  version: number;
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";

  // Product
  productName: string;
  sku?: string;
  gtin?: string;
  category?: string;
  brand?: string;
  description?: string;
  productImage?: string;
  countryOfOrigin?: string;
  batchNumber?: string;

  // Manufacturer
  companyName?: string;
  manufacturerAddress?: string;
  website?: string;

  // Materials
  materials?: DPPMaterial[];

  // Suppliers
  suppliers?: DPPSupplier[];

  // Sustainability (from LCA)
  carbonFootprint?: number;
  waterFootprint?: number;
  energyConsumption?: number;
  wasteGeneration?: number;
  impactRating?: "LOW" | "MEDIUM" | "HIGH";

  // Certifications
  certifications?: DPPCertification[];

  // Compliance (from Dashboard)
  overallComplianceScore?: number;
  complianceStatus?: string;
  applicableRegulations?: string[];

  // Circularity
  repairable?: boolean;
  recyclable?: boolean;
  recycledContent?: number;
  reuseInstructions?: string;
  disposalInstructions?: string;

  // QR
  qrCode?: string;
  publicUrl?: string;

  createdAt?: string;
  updatedAt?: string;
}

export interface DPPPublicView {
  passportNumber: string;
  productName: string;
  sku?: string;
  gtin?: string;
  category?: string;
  brand?: string;
  description?: string;
  productImage?: string;
  countryOfOrigin?: string;
  companyName?: string;
  manufacturerAddress?: string;
  website?: string;
  materials?: DPPMaterial[];
  manufacturingFacility?: string;
  productionDate?: string;
  batchNumber?: string;
  suppliers?: DPPSupplier[];
  sustainabilityMetrics?: SustainabilityMetrics;
  certifications?: DPPCertification[];
  complianceStatus?: string;
  applicableRegulations?: string[];
  circularity?: {
    repairable: boolean;
    recyclable: boolean;
    recycledContent: number;
    reuseInstructions?: string;
    disposalInstructions?: string;
  };
  qrCode?: string;
  publicUrl?: string;
}

export interface DPPCreateInput {
  productName: string;
  sku?: string;
  gtin?: string;
  category?: string;
  brand?: string;
  description?: string;
  countryOfOrigin?: string;
  batchNumber?: string;
  materials?: DPPMaterial[];
  suppliers?: DPPSupplier[];
  repairable?: boolean;
  recyclable?: boolean;
  recycledContent?: number;
  reuseInstructions?: string;
  disposalInstructions?: string;
}

// ─── Service ───────────────────────────────────────────────────────────────

export const dppService = {
  async getMyPassports(): Promise<DPPPassport[]> {
    const res = await api.get("/dpp");
    return res.data.data;
  },

  async getPassportById(id: string): Promise<DPPPassport> {
    const res = await api.get(`/dpp/${id}`);
    return res.data.data;
  },

  async generatePassport(input: DPPCreateInput): Promise<DPPPassport> {
    const res = await api.post("/dpp", input);
    return res.data.data;
  },

  async updatePassport(id: string, data: Partial<DPPCreateInput>): Promise<DPPPassport> {
    const res = await api.put(`/dpp/${id}`, data);
    return res.data.data;
  },

  async deletePassport(id: string): Promise<void> {
    await api.delete(`/dpp/${id}`);
  },

  async regeneratePassport(id: string): Promise<DPPPassport> {
    const res = await api.post(`/dpp/${id}/regenerate`);
    return res.data.data;
  },

  async generateQRCode(id: string): Promise<{ qrCode: string; publicUrl: string }> {
    const res = await api.post(`/dpp/${id}/qrcode`);
    return res.data.data;
  },

  async getPublicPassport(passportNumber: string): Promise<DPPPublicView> {
    // Call the public unauthenticated endpoint directly (no API prefix)
    const res = await axios.get(`/public/passport/${passportNumber}`);
    return res.data.data;
  },
};
