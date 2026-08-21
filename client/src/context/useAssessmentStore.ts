import { create } from "zustand";
import type { AssessmentData, CertificationItem } from "../services/assessmentService";
import { assessmentService } from "../services/assessmentService";

export type WizardStep = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7; // 0 = Welcome, 1-5 = Form, 6 = Review, 7 = Generating

interface AssessmentState {
  data: AssessmentData;
  step: WizardStep;
  isLoading: boolean;
  isDraftSaved: boolean;
  isGenerating: boolean;
  hasExistingAssessment: boolean;
  error: string | null;

  setStep: (step: WizardStep) => void;
  updateField: <K extends keyof AssessmentData>(field: K, value: AssessmentData[K]) => void;
  addCertification: (cert: CertificationItem) => void;
  removeCertification: (index: number) => void;
  loadAssessment: () => Promise<void>;
  saveDraft: () => Promise<void>;
  submitAssessment: () => Promise<void>;
  clearError: () => void;
}

const initialData: AssessmentData = {
  companyName: "",
  industry: "Sustainable Textiles & Apparel",
  businessType: "Manufacturer & Exporter",
  country: "Germany",
  headquarters: "Berlin, Germany",
  yearEstablished: 2012,
  employeeCount: 250,
  annualRevenue: "€10M - €25M",
  website: "https://example.com",
  companyDescription: "Manufacturer of organic woven cotton apparel and sustainable garments.",
  hsnCode: "6109.10",

  manufacturingFacilities: 2,
  productsManufactured: ["Organic Cotton Shirts", "Recycled Polyester Jackets"],
  productionVolume: "250,000 units/year",
  rawMaterials: ["GOTS Cotton", "GRS Polyester"],
  supplierCountries: ["India", "Turkey", "Portugal"],
  exportCountries: ["France", "Italy", "USA", "UK"],
  manufacturingProcesses: ["Knitting", "Weaving", "Dyeing", "Finishing", "Garment Assembly"],

  postIndustrialT2TPercentage: 25,
  postConsumerT2TPercentage: 45,
  t2tScrapRecycledPercentage: 30,

  renewableEnergyPercentage: 35,
  primaryEnergySource: "Rooftop Solar PV & Grid Power",
  waterManagement: "Closed-Loop Reverse Osmosis System",
  wasteManagement: "Zero Fabric Scrap to Landfill",
  chemicalManagement: "ZDHC Level 3 Compliant",
  recyclingProgram: "Post-Industrial Selvedge Fiber Recycling",
  carbonReductionInitiatives: ["Biomass Boiler Conversion", "Heat Exchanger Recovery"],

  certifications: ["GOTS", "OEKO-TEX Standard 100", "GRS"],
  certificationsList: [
    { name: "GOTS", status: "ACTIVE", certificateNumber: "GOTS-2026-8812" },
    { name: "OEKO-TEX Standard 100", status: "ACTIVE", certificateNumber: "OT-99412" },
  ],

  carbonNeutralTarget: 2030,
  waterReductionGoal: "30% reduction by 2027",
  wasteReductionGoal: "Zero waste to landfill by 2026",
  renewableEnergyGoal: 100,
  sustainabilityObjectives: ["Transition to 100% renewable grid power by 2028"],

  markets: ["EU", "USA", "UK"],
};

export const useAssessmentStore = create<AssessmentState>((set, get) => ({
  data: initialData,
  step: 0,
  isLoading: false,
  isDraftSaved: false,
  isGenerating: false,
  hasExistingAssessment: false,
  error: null,

  setStep: (step) => set({ step }),

  updateField: (field, value) => {
    set((state) => ({
      data: { ...state.data, [field]: value },
      isDraftSaved: false,
    }));
  },

  addCertification: (cert) => {
    set((state) => {
      const list = [...state.data.certificationsList, cert];
      const certNames = list.map((c) => c.name);
      return {
        data: { ...state.data, certificationsList: list, certifications: certNames },
        isDraftSaved: false,
      };
    });
  },

  removeCertification: (index) => {
    set((state) => {
      const list = state.data.certificationsList.filter((_, i) => i !== index);
      const certNames = list.map((c) => c.name);
      return {
        data: { ...state.data, certificationsList: list, certifications: certNames },
        isDraftSaved: false,
      };
    });
  },

  loadAssessment: async () => {
    set({ isLoading: true, isGenerating: false, error: null });
    try {
      const existing = await assessmentService.getMyAssessment();
      if (existing) {
        set({
          data: { ...initialData, ...existing },
          hasExistingAssessment: true,
          isLoading: false,
          isGenerating: false,
        });
      }
    } catch {
      // If 404, keep initial data
      set({ isLoading: false, hasExistingAssessment: false, isGenerating: false });
    }
  },

  saveDraft: async () => {
    set({ isLoading: true, error: null });
    try {
      const { hasExistingAssessment, data } = get();
      let res: AssessmentData;
      if (hasExistingAssessment) {
        res = await assessmentService.updateAssessment(data);
      } else {
        res = await assessmentService.createAssessment(data);
        set({ hasExistingAssessment: true });
      }
      set({ data: { ...data, ...res }, isDraftSaved: true, isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to save draft.", isLoading: false });
    }
  },

  submitAssessment: async () => {
    set({ isLoading: true, error: null });
    try {
      const { hasExistingAssessment, data } = get();
      let res: AssessmentData;
      if (hasExistingAssessment) {
        res = await assessmentService.updateAssessment({ ...data, assessmentStatus: "COMPLETED" });
      } else {
        res = await assessmentService.createAssessment({ ...data, assessmentStatus: "COMPLETED" });
        set({ hasExistingAssessment: true });
      }
      set({ data: { ...data, ...res }, isGenerating: true, isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to submit assessment.", isLoading: false });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
