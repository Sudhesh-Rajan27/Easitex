import mongoose from "mongoose";

const { Schema, model } = mongoose;

const requirementItemSchema = new Schema(
  {
    regulationCode: { type: String, required: true },
    requirement: { type: String, required: true },
    status: { type: String, enum: ["COMPLIANT", "PARTIAL", "NOT_COMPLIANT"], required: true },
    remarks: { type: String, default: "" },
  },
  { _id: false }
);

const missingItemSchema = new Schema(
  {
    requirement: { type: String, required: true },
    reason: { type: String, required: true },
    priority: { type: String, enum: ["HIGH", "MEDIUM", "LOW"], default: "MEDIUM" },
    recommendation: { type: String, required: true },
  },
  { _id: false }
);

const regulatoryStatusSchema = new Schema(
  {
    regulation: { type: String, required: true },
    code: { type: String, required: true },
    applicable: { type: Boolean, default: true },
    compliant: { type: Boolean, default: false },
    score: { type: Number, default: 0 },
    status: { type: String, default: "PARTIALLY_COMPLIANT" },
    nextReview: { type: Date, default: null },
  },
  { _id: false }
);

const complianceDashboardSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    assessmentId: {
      type: Schema.Types.ObjectId,
      ref: "Assessment",
      default: null,
    },

    // Overall Compliance
    overallScore: { type: Number, default: 0, min: 0, max: 100 },
    status: {
      type: String,
      enum: ["POOR", "NEEDS_IMPROVEMENT", "PARTIALLY_COMPLIANT", "COMPLIANT"],
      default: "NEEDS_IMPROVEMENT",
    },
    completionPercentage: { type: Number, default: 0, min: 0, max: 100 },

    // Sections & Breakdown
    applicableRegulations: [regulatoryStatusSchema],
    requirementChecklist: [requirementItemSchema],
    missingRequirements: [missingItemSchema],
    strengths: [{ type: String }],
    improvementAreas: [{ type: String }],

    // Summary
    totalRequirements: { type: Number, default: 0 },
    completedRequirements: { type: Number, default: 0 },
    pendingRequirements: { type: Number, default: 0 },
    highPriorityItems: { type: Number, default: 0 },

    generatedAt: { type: Date, default: Date.now },
    lastUpdated: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    collection: "compliance_dashboards",
  }
);

const ComplianceDashboard = model("ComplianceDashboard", complianceDashboardSchema);

export default ComplianceDashboard;
