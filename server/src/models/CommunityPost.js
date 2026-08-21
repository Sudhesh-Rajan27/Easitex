import mongoose from "mongoose";
import { FORUM_CATEGORIES } from "../constants/forumConstants.js";
import { POST_STATUS } from "../constants/communityConstants.js";

const { Schema, model } = mongoose;

const communityPostSchema = new Schema(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author is required."],
      index: true,
    },

    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      minlength: [3, "Title must be at least 3 characters."],
      maxlength: [200, "Title must not exceed 200 characters."],
    },

    content: {
      type: String,
      required: [true, "Content is required."],
      trim: true,
      minlength: [10, "Content must be at least 10 characters."],
    },

    category: {
      type: String,
      enum: Object.values(FORUM_CATEGORIES),
      default: FORUM_CATEGORIES.GENERAL,
      index: true,
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    status: {
      type: String,
      enum: Object.values(POST_STATUS),
      default: POST_STATUS.PENDING_REVIEW,
      index: true,
    },

    publishedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      default: null,
      trim: true,
    },

    isPinned: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Counter cache
    commentCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
communityPostSchema.index({ status: 1, isPinned: -1, createdAt: -1 });
communityPostSchema.index(
  { title: "text", content: "text", tags: "text" },
  { weights: { title: 10, tags: 5, content: 1 }, name: "community_post_text_idx" }
);

export const CommunityPost = model("CommunityPost", communityPostSchema);
export default CommunityPost;
