import { api } from "./api";

export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "SKIPPED";
export type TaskPriority = "HIGH" | "MEDIUM" | "LOW";
export type TaskCategory =
  | "Certification"
  | "Documentation"
  | "Manufacturing"
  | "Environmental"
  | "Supplier"
  | "Energy"
  | "Waste"
  | "Water"
  | "Traceability";

export interface ActionPlanTask {
  taskId: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  dueDay: number;
  estimatedHours: number;
  relatedRegulation?: string;
  relatedRequirement?: string;
  completedAt?: string | null;
  updatedBy?: string | null;
}

export interface MilestoneItem {
  milestoneId: string;
  title: string;
  description?: string;
  timeframe: string; // "Days 1–30", "Days 31–60", "Days 61–90"
  tasks: ActionPlanTask[];
}

export interface ActionPlanData {
  _id?: string;
  userId?: string;
  dashboardId?: string;
  generatedAt?: string;
  lastUpdated?: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  overallProgress: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks?: number;
  estimatedCompletion?: string;
  milestones: MilestoneItem[];
  completionHistory?: { taskId: string; completedAt: string; updatedBy: string }[];
}

export const actionPlanService = {
  async getActionPlan(): Promise<ActionPlanData> {
    const res = await api.get("/action-plan");
    return res.data.data;
  },

  async updateTaskStatus(taskId: string, status: TaskStatus): Promise<ActionPlanData> {
    const res = await api.put(`/action-plan/task/${taskId}`, { status });
    return res.data.data;
  },

  async regeneratePlan(): Promise<ActionPlanData> {
    const res = await api.post("/action-plan/regenerate");
    return res.data.data;
  },

  async getProgressSummary() {
    const res = await api.get("/action-plan/progress");
    return res.data.data;
  },

  async getUpcomingTasks(): Promise<ActionPlanTask[]> {
    const res = await api.get("/action-plan/upcoming");
    return res.data.data;
  },
};
