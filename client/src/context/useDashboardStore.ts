import { create } from "zustand";
import type { ComplianceDashboardData } from "../services/dashboardService";
import { dashboardService } from "../services/dashboardService";

interface DashboardState {
  data: ComplianceDashboardData | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;

  fetchDashboard: () => Promise<void>;
  refreshDashboard: () => Promise<void>;
  clearError: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  data: null,
  isLoading: false,
  isRefreshing: false,
  error: null,

  fetchDashboard: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await dashboardService.getDashboard();
      set({ data, isLoading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to load Compliance Dashboard.",
        isLoading: false,
      });
    }
  },

  refreshDashboard: async () => {
    set({ isRefreshing: true, error: null });
    try {
      const data = await dashboardService.refreshDashboard();
      set({ data, isRefreshing: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to refresh Compliance Dashboard.",
        isRefreshing: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
