// ─────────────────────────────────────────────────
//  src/models/forumReportModel.js
//  Mongoose Schema & Model for Forum Reports & Admin Moderation
// ─────────────────────────────────────────────────

import mongoose from "mongoose";
import {
  REPORT_TARGET_TYPES,
  REPORT_REASONS,
  REPORT_ACTIONS,
  REPORT_STATUS,
} from "../constants/forumConstants.js";

const { Schema, model } = mongoose;

const forumReportSchema = new Schema(
  {
    reporterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Reporter ID is required."],
    },

    targetType: {
      type: String,
      enum: Object.values(REPORT_TARGET_TYPES), // "POST" or "COMMENT"
      required: [true, "Target type is required."],
    },

    targetId: {
      type: Schema.Types.ObjectId,
      required: [true, "Target ID is required."],
    },

    reason: {
      type: String,
      enum: Object.values(REPORT_REASONS),
      required: [true, "Report reason is required."],
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: Object.values(REPORT_STATUS),
      default: REPORT_STATUS.PENDING,
    },

    actionTaken: {
      type: String,
      enum: Object.values(REPORT_ACTIONS),
      default: null,
    },

    resolvedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "forum_reports",
  }
);

// Indexes
forumReportSchema.index({ status: 1, createdAt: -1 });
forumReportSchema.index({ targetType: 1, targetId: 1 });

export const ForumReport = model("ForumReport", forumReportSchema);
export default ForumReport;
