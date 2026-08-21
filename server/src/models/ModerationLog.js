import mongoose from "mongoose";
import { MODERATION_ACTION, ENTITY_TYPE } from "../constants/moderationConstants.js";

const { Schema, model } = mongoose;

const moderationLogSchema = new Schema(
  {
    entityType: {
      type: String,
      enum: Object.values(ENTITY_TYPE),
      required: [true, "Entity type is required."],
      index: true,
    },

    entityId: {
      type: Schema.Types.ObjectId,
      required: [true, "Entity ID is required."],
      index: true,
    },

    action: {
      type: String,
      enum: Object.values(MODERATION_ACTION),
      required: [true, "Moderation action is required."],
      index: true,
    },

    performedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User performing action is required."],
      index: true,
    },

    previousStatus: {
      type: String,
      default: null,
    },

    newStatus: {
      type: String,
      default: null,
    },

    reason: {
      type: String,
      default: null,
      trim: true,
    },

    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

moderationLogSchema.index({ entityId: 1, entityType: 1, createdAt: -1 });

export const ModerationLog = model("ModerationLog", moderationLogSchema);
export default ModerationLog;
