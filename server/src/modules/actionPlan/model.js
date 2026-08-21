import mongoose from "mongoose";

const { Schema, model } = mongoose;

const taskSchema = new Schema(
  {
    taskId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Certification", "Documentation", "Manufacturing", "Environmental", "Supplier", "Energy", "Waste", "Water", "Traceability"],
      default: "Environmental",
    },
    priority: { type: String, enum: ["HIGH", "MEDIUM", "LOW"], default: "MEDIUM" },
    status: { type: String, enum: ["PENDING", "IN_PROGRESS", "COMPLETED", "SKIPPED"], default: "PENDING" },
    dueDay: { type: Number, required: true, min: 1, max: 90 },
    estimatedHours: { type: Number, default: 8, min: 1 },
    relatedRegulation: { type: String, trim: true, default: "ESPR" },
    relatedRequirement: { type: String, trim: true, default: "" },
    completedAt: { type: Date, default: null },
    updatedBy: { type: String, default: null },
  },
  { _id: false }
);

const milestoneSchema = new Schema(
  {
    milestoneId: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    timeframe: { type: String, required: true }, // "Days 1–30", "Days 31–60", "Days 61–90"
    tasks: [taskSchema],
  },
  { _id: false }
);

const completionHistorySchema = new Schema(
  {
    taskId: { type: String, required: true },
    completedAt: { type: Date, default: Date.now },
    updatedBy: { type: String, default: "User" },
  },
  { _id: false }
);

const actionPlanSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    dashboardId: {
      type: Schema.Types.ObjectId,
      ref: "ComplianceDashboard",
      default: null,
    },
    generatedAt: { type: Date, default: Date.now },
    lastUpdated: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"],
      default: "NOT_STARTED",
    },

    // Overall Progress
    overallProgress: { type: Number, default: 0, min: 0, max: 100 },
    completedTasks: { type: Number, default: 0 },
    pendingTasks: { type: Number, default: 0 },
    overdueTasks: { type: Number, default: 0 },
    estimatedCompletion: { type: String, default: "90 Days" },

    milestones: [milestoneSchema],
    completionHistory: [completionHistorySchema],
  },
  {
    timestamps: true,
    collection: "action_plans",
  }
);

const ActionPlan = model("ActionPlan", actionPlanSchema);

export default ActionPlan;
