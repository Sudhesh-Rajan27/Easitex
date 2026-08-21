// ─────────────────────────────────────────────────
//  src/models/forumLikeModel.js
//  Mongoose Schema & Model for Forum Likes (Posts & Comments)
// ─────────────────────────────────────────────────

import mongoose from "mongoose";
import { REPORT_TARGET_TYPES } from "../constants/forumConstants.js";

const { Schema, model } = mongoose;

const forumLikeSchema = new Schema(
  {
    targetType: {
      type: String,
      enum: Object.values(REPORT_TARGET_TYPES), // "POST" or "COMMENT"
      required: [true, "Target type is required."],
    },

    targetId: {
      type: Schema.Types.ObjectId,
      required: [true, "Target ID is required."],
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required."],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "forum_likes",
  }
);

// Compound Unique Index guarantees a user can like a post or comment ONLY ONCE
forumLikeSchema.index(
  { targetType: 1, targetId: 1, userId: 1 },
  { unique: true }
);

export const ForumLike = model("ForumLike", forumLikeSchema);
export default ForumLike;
