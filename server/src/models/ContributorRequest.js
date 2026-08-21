import mongoose from "mongoose";
import { CONTRIBUTOR_STATUS } from "../constants/contributorConstants.js";

const { Schema, model } = mongoose;

const contributorRequestSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required."],
      index: true,
    },

    professionalBackground: {
      type: String,
      required: [true, "Professional background is required."],
      trim: true,
    },

    organization: {
      type: String,
      required: [true, "Organization is required."],
      trim: true,
    },

    areasOfExpertise: [
      {
        type: String,
        trim: true,
      },
    ],

    reasonForContribution: {
      type: String,
      required: [true, "Reason for contribution is required."],
      trim: true,
    },

    credentials: [
      {
        type: String,
        trim: true,
      },
    ],

    sourceOfCredibility: {
      type: String,
      required: [true, "Source of credibility information is required."],
      trim: true,
    },

    status: {
      type: String,
      enum: Object.values(CONTRIBUTOR_STATUS),
      default: CONTRIBUTOR_STATUS.PENDING,
      index: true,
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

    adminNotes: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const ContributorRequest = model("ContributorRequest", contributorRequestSchema);
export default ContributorRequest;
