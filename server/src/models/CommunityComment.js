import mongoose from "mongoose";
import { COMMENT_STATUS } from "../constants/communityConstants.js";

const { Schema, model } = mongoose;

const communityCommentSchema = new Schema(
  {
    post: {
      type: Schema.Types.ObjectId,
      ref: "CommunityPost",
      required: [true, "Post ID is required."],
      index: true,
    },

    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author is required."],
      index: true,
    },

    content: {
      type: String,
      required: [true, "Content is required."],
      trim: true,
      minlength: [1, "Comment content cannot be empty."],
      maxlength: [1000, "Comment cannot exceed 1000 characters."],
    },

    status: {
      type: String,
      enum: Object.values(COMMENT_STATUS),
      default: COMMENT_STATUS.PUBLISHED,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
communityCommentSchema.index({ post: 1, status: 1, createdAt: 1 });

export const CommunityComment = model("CommunityComment", communityCommentSchema);
export default CommunityComment;
