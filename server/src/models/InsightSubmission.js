import mongoose from "mongoose";
import { SUBMISSION_STATUS, SOURCE_TYPES, CONTENT_TYPES } from "../constants/insightConstants.js";
import { KNOWLEDGE_CATEGORIES } from "../modules/knowledge/model.js";

const { Schema, model } = mongoose;

const submissionSourceSchema = new Schema({
  sourceType: {
    type: String,
    enum: Object.values(SOURCE_TYPES),
    required: [true, "Source type is required."],
  },

  name: {
    type: String,
    required: [true, "Source name is required."],
    trim: true,
  },

  url: {
    type: String,
    required: [true, "Source URL is required."],
    trim: true,
  },

  documentTitle: {
    type: String,
    default: null,
    trim: true,
  },

  publicationDate: {
    type: Date,
    default: null,
  },

  description: {
    type: String,
    default: null,
    trim: true,
  },

  verificationStatus: {
    type: String,
    enum: ["PENDING", "VERIFIED", "REJECTED"],
    default: "PENDING",
  },
});

const insightSubmissionSchema = new Schema(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author ID is required."],
      index: true,
    },

    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      maxlength: [200, "Title must not exceed 200 characters."],
    },

    content: {
      type: String,
      required: [true, "Content is required."],
      trim: true,
    },

    summary: {
      type: String,
      required: [true, "Summary is required."],
      trim: true,
      maxlength: [600, "Summary must not exceed 600 characters."],
    },

    contentType: {
      type: String,
      enum: Object.values(CONTENT_TYPES),
      required: [true, "Content type is required."],
      index: true,
    },

    category: {
      type: String,
      enum: Object.values(KNOWLEDGE_CATEGORIES),
      required: [true, "Category is required."],
      index: true,
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    sources: {
      type: [submissionSourceSchema],
      validate: {
        validator: function (val) {
          return val && val.length > 0;
        },
        message: "At least one verifiable source is required.",
      },
    },

    status: {
      type: String,
      enum: Object.values(SUBMISSION_STATUS),
      default: SUBMISSION_STATUS.PENDING_REVIEW,
      index: true,
    },

    adminNotes: {
      type: String,
      default: null,
      trim: true,
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    publishedAt: {
      type: Date,
      default: null,
    },

    articleId: {
      type: Schema.Types.ObjectId,
      ref: "KnowledgeArticle",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const InsightSubmission = model("InsightSubmission", insightSubmissionSchema);
export default InsightSubmission;
