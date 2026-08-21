import { create } from "zustand";
import type {
  LCAReportData,
  LCASummaryMetrics,
  RawMaterialInput,
  TransportStageInput,
} from "../services/lcaService";
import { lcaService } from "../services/lcaService";

export type LCAView = "DASHBOARD" | "WIZARD" | "DETAIL" | "COMPARE";
export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; // 1-6 = Form, 7 = Review, 8 = Generating

interface LCAState {
  reports: LCAReportData[];
  selectedReport: LCAReportData | null;
  summaryMetrics: LCASummaryMetrics | null;
  compareData: Partial<LCAReportData>[];
  currentView: LCAView;
  wizardStep: WizardStep;
  formData: Partial<LCAReportData>;
  isLoading: boolean;
  isGenerating: boolean;
  error: string | null;

  setView: (view: LCAView) => void;
  setWizardStep: (step: WizardStep) => void;
  updateFormField: <K extends keyof LCAReportData>(field: K, value: LCAReportData[K]) => void;
  addRawMaterial: (mat: RawMaterialInput) => void;
  removeRawMaterial: (index: number) => void;
  addTransportStage: (stage: TransportStageInput) => void;
  removeTransportStage: (index: number) => void;

  fetchReports: () => Promise<void>;
  fetchReportById: (id: string) => Promise<void>;
  fetchSummary: () => Promise<void>;
  calculateLCA: () => Promise<LCAReportData | null>;
  deleteReport: (id: string) => Promise<void>;
  fetchComparison: (ids?: string[]) => Promise<void>;
  resetForm: () => void;
  clearError: () => void;
}

const initialFormData: Partial<LCAReportData> = {
  productName: "",
  productCategory: "T-Shirts & Tops",
  sku: "TSH-2026-001",
  hsnCode: "6109.10",
  functionalUnit: "1 Cotton T-Shirt (250g)",
  weight: 0.25,
  unit: "kg",
  systemBoundary: "Cradle-to-Gate",
  destinationCountry: "Germany",

  rawMaterials: [
    { materialName: "GOTS COTTON", percentage: 80, originCountry: "India", transportDistance: 1200, transportMode: "Truck" },
    { materialName: "RECYCLED POLYESTER", percentage: 20, originCountry: "Turkey", transportDistance: 850, transportMode: "Truck" },
  ],
  postIndustrialT2T: 25,
  postConsumerT2T: 45,

  energySource: "Rooftop Solar PV & Grid",
  electricityConsumption: 3.5,
  fuelConsumption: 0,
  waterConsumption: 320,
  chemicalUsage: "ZDHC Level 3 PFC-Free",
  wasteGenerated: 0.03,
  recycledMaterialPercentage: 20,

  transportation: [
    { from: "Mumbai Mill", to: "Hamburg Port", distance: 6500, transportMode: "Ship" },
    { from: "Hamburg Port", to: "Berlin Warehouse", distance: 280, transportMode: "Truck" },
  ],

  packagingMaterial: "RECYCLABLE POLYBAG",
  packagingWeight: 0.02,
  packagingRecyclable: true,
  packagingRecycledContent: 50,

  endOfLifeRecyclable: true,
  landfillPercentage: 20,
  incinerationPercentage: 20,
  recyclingPercentage: 60,
  upcyclablePercentage: 30,
  repairabilityRating: 8,
  lifespanExtensionYears: 3,
};

export const useLCAStore = create<LCAState>((set, get) => ({
  reports: [],
  selectedReport: null,
  summaryMetrics: null,
  compareData: [],
  currentView: "DASHBOARD",
  wizardStep: 1,
  formData: initialFormData,
  isLoading: false,
  isGenerating: false,
  error: null,

  setView: (view) => set({ currentView: view }),
  setWizardStep: (step) => set({ wizardStep: step }),

  updateFormField: (field, value) => {
    set((state) => ({
      formData: { ...state.formData, [field]: value },
    }));
  },

  addRawMaterial: (mat) => {
    set((state) => ({
      formData: {
        ...state.formData,
        rawMaterials: [...(state.formData.rawMaterials || []), mat],
      },
    }));
  },

  removeRawMaterial: (index) => {
    set((state) => ({
      formData: {
        ...state.formData,
        rawMaterials: (state.formData.rawMaterials || []).filter((_, i) => i !== index),
      },
    }));
  },

  addTransportStage: (stage) => {
    set((state) => ({
      formData: {
        ...state.formData,
        transportation: [...(state.formData.transportation || []), stage],
      },
    }));
  },

  removeTransportStage: (index) => {
    set((state) => ({
      formData: {
        ...state.formData,
        transportation: (state.formData.transportation || []).filter((_, i) => i !== index),
      },
    }));
  },

  fetchReports: async () => {
    set({ isLoading: true, error: null });
    try {
      const reports = await lcaService.getMyLCAReports();
      const summaryMetrics = await lcaService.getLCASummary();
      set({ reports, summaryMetrics, isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to load LCA reports.", isLoading: false });
    }
  },

  fetchReportById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const report = await lcaService.getLCAReportById(id);
      set({ selectedReport: report, currentView: "DETAIL", isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to load LCA report.", isLoading: false });
    }
  },

  fetchSummary: async () => {
    try {
      const summaryMetrics = await lcaService.getLCASummary();
      set({ summaryMetrics });
    } catch {
      /* ignore */
    }
  },

  calculateLCA: async () => {
    set({ isLoading: true, isGenerating: true, error: null });
    try {
      const { formData } = get();
      const report = await lcaService.calculateLCA(formData);
      await get().fetchReports();
      set({ selectedReport: report, isLoading: false });
      return report;
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to calculate LCA report.",
        isLoading: false,
        isGenerating: false,
      });
      return null;
    }
  },

  deleteReport: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await lcaService.deleteLCAReport(id);
      await get().fetchReports();
      set({ isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to delete LCA report.", isLoading: false });
    }
  },

  fetchComparison: async (ids) => {
    set({ isLoading: true, error: null });
    try {
      const compareData = await lcaService.compareLCAReports(ids);
      set({ compareData, currentView: "COMPARE", isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to generate comparison.", isLoading: false });
    }
  },

  resetForm: () => set({ formData: initialFormData, wizardStep: 1 }),
  clearError: () => set({ error: null }),
}));
