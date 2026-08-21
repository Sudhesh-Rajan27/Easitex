// ─────────────────────────────────────────────────
//  src/models/forumPostModel.js
//  Mongoose Schema & Model for Forum Post
// ─────────────────────────────────────────────────

import mongoose from "mongoose";
import { FORUM_CATEGORIES, POST_STATUS } from "../constants/forumConstants.js";

const { Schema, model } = mongoose;

const forumPostSchema = new Schema(
  {
    authorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author ID is required."],
    },

    title: {
      type: String,
      required: [true, "Post title is required."],
      trim: true,
      minlength: [3, "Title must be at least 3 characters."],
      maxlength: [200, "Title cannot exceed 200 characters."],
    },

    content: {
      type: String,
      required: [true, "Post content is required."],
      trim: true,
      minlength: [10, "Content must be at least 10 characters."],
    },

    category: {
      type: String,
      enum: {
        values: Object.values(FORUM_CATEGORIES),
        message: "{VALUE} is not a valid forum category.",
      },
      default: FORUM_CATEGORIES.GENERAL,
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    viewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: {
        values: Object.values(POST_STATUS),
        message: "{VALUE} is not a valid post status.",
      },
      default: POST_STATUS.ACTIVE,
    },
  },
  {
    timestamps: true,
    collection: "forum_posts",
  }
);

// Indexes
forumPostSchema.index({ status: 1, createdAt: -1 });
forumPostSchema.index({ category: 1, status: 1, createdAt: -1 });
forumPostSchema.index({ authorId: 1, createdAt: -1 });
forumPostSchema.index(
  { title: "text", content: "text", tags: "text" },
  { weights: { title: 10, tags: 5, content: 1 }, name: "forum_post_text_idx" }
);

export const ForumPost = model("ForumPost", forumPostSchema);
export default ForumPost;
