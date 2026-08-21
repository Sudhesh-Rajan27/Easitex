// ─────────────────────────────────────────────────
//  src/models/forumCommentModel.js
//  Mongoose Schema & Model for Forum Comment
// ─────────────────────────────────────────────────

import mongoose from "mongoose";
import { COMMENT_STATUS } from "../constants/forumConstants.js";

const { Schema, model } = mongoose;

const forumCommentSchema = new Schema(
  {
    postId: {
      type: Schema.Types.ObjectId,
      ref: "ForumPost",
      required: [true, "Post ID is required."],
    },

    authorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author ID is required."],
    },

    content: {
      type: String,
      required: [true, "Comment content is required."],
      trim: true,
      minlength: [1, "Comment cannot be empty."],
    },

    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: {
        values: Object.values(COMMENT_STATUS),
        message: "{VALUE} is not a valid comment status.",
      },
      default: COMMENT_STATUS.ACTIVE,
    },
  },
  {
    timestamps: true,
    collection: "forum_comments",
  }
);

// Indexes
forumCommentSchema.index({ postId: 1, status: 1, createdAt: 1 });
forumCommentSchema.index({ authorId: 1, createdAt: -1 });

export const ForumComment = model("ForumComment", forumCommentSchema);
export default ForumComment;
