import { api } from "./api";

export interface RegulationStatusItem {
  regulation: string;
  code: string;
  applicable: boolean;
  compliant: boolean;
  score: number;
  status: "COMPLIANT" | "PARTIALLY_COMPLIANT" | "NEEDS_IMPROVEMENT" | "POOR";
  nextReview?: string | null;
}

export interface RequirementChecklistItem {
  regulationCode: string;
  requirement: string;
  status: "COMPLIANT" | "PARTIAL" | "NOT_COMPLIANT";
  remarks: string;
}

export interface MissingRequirementItem {
  requirement: string;
  reason: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  recommendation: string;
}

export interface ComplianceDashboardData {
  _id?: string;
  userId?: string;
  overallScore: number;
  status: "POOR" | "NEEDS_IMPROVEMENT" | "PARTIALLY_COMPLIANT" | "COMPLIANT";
  completionPercentage: number;
  applicableRegulations: RegulationStatusItem[];
  requirementChecklist: RequirementChecklistItem[];
  missingRequirements: MissingRequirementItem[];
  strengths: string[];
  improvementAreas: string[];
  totalRequirements: number;
  completedRequirements: number;
  pendingRequirements: number;
  highPriorityItems: number;
  generatedAt?: string;
  lastUpdated?: string;
}

export const dashboardService = {
  async getDashboard(): Promise<ComplianceDashboardData> {
    const res = await api.get("/compliance-dashboard");
    return res.data.data;
  },

  async refreshDashboard(): Promise<ComplianceDashboardData> {
    const res = await api.post("/compliance-dashboard/refresh");
    return res.data.data;
  },

  async getSummary() {
    const res = await api.get("/compliance-dashboard/summary");
    return res.data.data;
  },

  async getRegulations(): Promise<RegulationStatusItem[]> {
    const res = await api.get("/compliance-dashboard/regulations");
    return res.data.data;
  },

  async getMissing(): Promise<MissingRequirementItem[]> {
    const res = await api.get("/compliance-dashboard/missing");
    return res.data.data;
  },

  async getStrengths(): Promise<string[]> {
    const res = await api.get("/compliance-dashboard/strengths");
    return res.data.data;
  },

  async getImprovements(): Promise<string[]> {
    const res = await api.get("/compliance-dashboard/improvements");
    return res.data.data;
  },
};
