import { create } from "zustand";
import type { DPPPassport, DPPCreateInput } from "../services/dppService";
import { dppService } from "../services/dppService";

export type DPPView = "DASHBOARD" | "WIZARD" | "DETAIL" | "EDIT";
export type DPPWizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1-6=Form, 7=Generating

interface DPPState {
  passports: DPPPassport[];
  selectedPassport: DPPPassport | null;
  currentView: DPPView;
  wizardStep: DPPWizardStep;
  formData: Partial<DPPCreateInput>;
  isLoading: boolean;
  isGenerating: boolean;
  error: string | null;

  setView: (view: DPPView) => void;
  setWizardStep: (step: DPPWizardStep) => void;
  updateFormField: <K extends keyof DPPCreateInput>(field: K, value: DPPCreateInput[K]) => void;

  fetchPassports: () => Promise<void>;
  fetchPassportById: (id: string) => Promise<void>;
  createPassport: () => Promise<DPPPassport | null>;
  regeneratePassport: (id: string) => Promise<void>;
  deletePassport: (id: string) => Promise<void>;
  resetForm: () => void;
  clearError: () => void;
}

const initialFormData: Partial<DPPCreateInput> = {
  productName: "",
  sku: "",
  gtin: "",
  category: "Outerwear & Hoodies",
  brand: "",
  description: "",
  countryOfOrigin: "",
  batchNumber: "",
  materials: [],
  suppliers: [],
  repairable: true,
  recyclable: true,
  recycledContent: 0,
  reuseInstructions: "Wash at 30°C and air dry to prolong garment life.",
  disposalInstructions: "Deposit at certified textile recycling points.",
};

export const useDPPStore = create<DPPState>((set, get) => ({
  passports: [],
  selectedPassport: null,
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

  fetchPassports: async () => {
    set({ isLoading: true, error: null });
    try {
      const passports = await dppService.getMyPassports();
      set({ passports, isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to load passports.", isLoading: false });
    }
  },

  fetchPassportById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const passport = await dppService.getPassportById(id);
      set({ selectedPassport: passport, currentView: "DETAIL", isLoading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to load passport.", isLoading: false });
    }
  },

  createPassport: async () => {
    set({ isLoading: true, isGenerating: true, error: null });
    try {
      const { formData } = get();
      const passport = await dppService.generatePassport(formData as DPPCreateInput);
      await get().fetchPassports();
      set({ selectedPassport: passport, isLoading: false });
      return passport;
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to generate passport.",
        isLoading: false,
        isGenerating: false,
      });
      return null;
    }
  },

  regeneratePassport: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const passport = await dppService.regeneratePassport(id);
      set({ selectedPassport: passport, isLoading: false });
      await get().fetchPassports();
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to regenerate passport.", isLoading: false });
    }
  },

  deletePassport: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await dppService.deletePassport(id);
      await get().fetchPassports();
      set({ isLoading: false, selectedPassport: null, currentView: "DASHBOARD" });
    } catch (err: any) {
      set({ error: err.response?.data?.message || "Failed to delete passport.", isLoading: false });
    }
  },

  resetForm: () => set({ formData: initialFormData, wizardStep: 1 }),
  clearError: () => set({ error: null }),
}));
