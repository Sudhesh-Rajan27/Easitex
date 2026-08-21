import { api } from "./api";

export interface CertificationItem {
  name: string;
  status: "ACTIVE" | "EXPIRED" | "IN_PROGRESS" | "PENDING";
  expiryDate?: string | null;
  certificateNumber?: string | null;
}

export interface AssessmentData {
  _id?: string;
  companyName: string;
  industry: string;
  businessType: string;
  country: string;
  headquarters: string;
  yearEstablished: number;
  employeeCount: number;
  annualRevenue?: string | null;
  website?: string | null;
  companyDescription?: string | null;
  hsnCode?: string | null;

  manufacturingFacilities: number;
  productsManufactured: string[];
  productionVolume?: string | null;
  rawMaterials: string[];
  supplierCountries: string[];
  exportCountries: string[];
  manufacturingProcesses: string[];

  postIndustrialT2TPercentage?: number;
  postConsumerT2TPercentage?: number;
  t2tScrapRecycledPercentage?: number;

  renewableEnergyPercentage: number;
  primaryEnergySource: string;
  waterManagement?: string | null;
  wasteManagement?: string | null;
  chemicalManagement?: string | null;
  recyclingProgram?: string | null;
  carbonReductionInitiatives: string[];

  certifications: string[];
  certificationsList: CertificationItem[];

  carbonNeutralTarget: number;
  waterReductionGoal?: string | null;
  wasteReductionGoal?: string | null;
  renewableEnergyGoal: number;
  sustainabilityObjectives: string[];

  markets: string[];
  applicableRegulations?: string[];
  completionPercentage?: number;
  sustainabilityScore?: number;
  assessmentStatus?: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
}

export const calculateSustainabilityScore = (data: Partial<AssessmentData>): number => {
  // 1. Textile-to-Textile Circularity (25% max)
  const t2tInd = Number(data.postIndustrialT2TPercentage || 20);
  const t2tCons = Number(data.postConsumerT2TPercentage || 35);
  const t2tScore = Math.min(25, (t2tInd * 0.12) + (t2tCons * 0.13));

  // 2. Renewable Energy & Goal (20% max)
  const renewPct = Number(data.renewableEnergyPercentage || 0);
  const renewGoal = Number(data.renewableEnergyGoal || 0);
  const energyScore = Math.min(20, (renewPct * 0.15) + (renewGoal * 0.05));

  // 3. Certifications (15% max)
  const certsCount = (data.certificationsList || []).length || (data.certifications || []).length;
  const certsScore = Math.min(15, certsCount * 5);

  // 4. Environmental Management (20% max)
  let envScore = 0;
  if (data.waterManagement) envScore += 5;
  if (data.wasteManagement) envScore += 5;
  if (data.chemicalManagement) envScore += 5;
  if (data.recyclingProgram) envScore += 5;

  // 5. HSN & Destination Readiness (20% max)
  let scopeScore = 10;
  if (data.hsnCode) scopeScore += 5;
  if ((data.exportCountries || []).length > 0 || (data.markets || []).length > 0) scopeScore += 5;

  const totalScore = Math.round(t2tScore + energyScore + certsScore + envScore + scopeScore);
  return Math.min(100, Math.max(0, totalScore));
};

export const calculateCompletionPercentage = (data: Partial<AssessmentData>) => {
  const fields = [
    "companyName", "industry", "businessType", "country", "headquarters", "employeeCount",
    "annualRevenue", "website", "companyDescription", "manufacturingFacilities", "productionVolume",
    "primaryEnergySource", "waterManagement", "wasteManagement", "chemicalManagement", "recyclingProgram",
    "waterReductionGoal", "wasteReductionGoal"
  ];

  const arrayFields = [
    "productsManufactured", "rawMaterials", "supplierCountries", "exportCountries",
    "manufacturingProcesses", "carbonReductionInitiatives", "certifications", "markets", "sustainabilityObjectives"
  ];

  let completed = 0;
  const total = fields.length + arrayFields.length;

  fields.forEach((f) => {
    const val = (data as any)[f];
    if (val !== undefined && val !== null && val !== "") completed++;
  });

  arrayFields.forEach((af) => {
    const val = (data as any)[af];
    if (Array.isArray(val) && val.length > 0) completed++;
  });

  const percentage = Math.round((completed / total) * 100);
  return { completionPercentage: percentage, completedFields: completed, totalFields: total };
};

export const assessmentService = {
  async getMyAssessment(): Promise<AssessmentData> {
    const res = await api.get("/company-assessment/me");
    return res.data.data;
  },

  async createAssessment(data: Partial<AssessmentData>): Promise<AssessmentData> {
    const res = await api.post("/company-assessment", data);
    return res.data.data;
  },

  async updateAssessment(data: Partial<AssessmentData>): Promise<AssessmentData> {
    const res = await api.put("/company-assessment", data);
    return res.data.data;
  },

  async getSummary() {
    const res = await api.get("/company-assessment/summary");
    return res.data.data;
  },

  async getRegulations() {
    const res = await api.get("/company-assessment/regulations");
    return res.data.data;
  },

  async getProgress() {
    const res = await api.get("/company-assessment/progress");
    return res.data.data;
  },
};
