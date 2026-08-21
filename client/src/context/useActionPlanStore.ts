import { create } from "zustand";
import type { ActionPlanData, ActionPlanTask, TaskStatus } from "../services/actionPlanService";
import { actionPlanService } from "../services/actionPlanService";

interface ActionPlanState {
  data: ActionPlanData | null;
  selectedTask: ActionPlanTask | null;
  isDrawerOpen: boolean;
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;

  fetchActionPlan: () => Promise<void>;
  updateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  regeneratePlan: () => Promise<void>;
  openTaskDrawer: (task: ActionPlanTask) => void;
  closeTaskDrawer: () => void;
  clearError: () => void;
}

export const useActionPlanStore = create<ActionPlanState>((set, get) => ({
  data: null,
  selectedTask: null,
  isDrawerOpen: false,
  isLoading: false,
  isUpdating: false,
  error: null,

  fetchActionPlan: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await actionPlanService.getActionPlan();
      set({ data, isLoading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to load 90-Day Action Plan.",
        isLoading: false,
      });
    }
  },

  updateTaskStatus: async (taskId, status) => {
    set({ isUpdating: true, error: null });
    try {
      const data = await actionPlanService.updateTaskStatus(taskId, status);
      const currentSelected = get().selectedTask;

      let updatedTask = currentSelected;
      if (currentSelected && currentSelected.taskId === taskId) {
        updatedTask = { ...currentSelected, status, completedAt: status === "COMPLETED" ? new Date().toISOString() : null };
      }

      set({ data, selectedTask: updatedTask, isUpdating: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to update task status.",
        isUpdating: false,
      });
    }
  },

  regeneratePlan: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await actionPlanService.regeneratePlan();
      set({ data, isLoading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to regenerate action plan.",
        isLoading: false,
      });
    }
  },

  openTaskDrawer: (task) => set({ selectedTask: task, isDrawerOpen: true }),
  closeTaskDrawer: () => set({ isDrawerOpen: false, selectedTask: null }),
  clearError: () => set({ error: null }),
}));
