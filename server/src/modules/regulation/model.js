// ─────────────────────────────────────────────────
//  src/modules/regulation/model.js
//  Regulation Center — Mongoose model (Phase 10)
// ─────────────────────────────────────────────────

import mongoose from "mongoose";
import {
  REGULATION_TYPE,
  REGULATORY_STATUS,
  PUBLICATION_STATUS,
  JURISDICTION,
  AFFECTED_AREA,
  INDUSTRY,
  RAG_STATUS,
} from "../../constants/regulationConstants.js";

const { Schema, model } = mongoose;

// ── Sub-schema: Official Source ───────────────────
//  Every published regulation must have a verifiable source.
//  source.name + source.url are required at publish time.

const sourceSchema = new Schema(
  {
    name:            { type: String, trim: true, default: "" },
    url:             { type: String, trim: true, default: "" },
    documentTitle:   { type: String, trim: true, default: "" },
    legalIdentifier: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const requirementSchema = new Schema(
  {
    title:          { type: String, trim: true, required: true },
    description:    { type: String, trim: true, required: true },
    mandatory:      { type: Boolean, default: true },
    applicability:  { type: String, trim: true, default: "" },
    status:         { type: String, default: "ACTIVE" },
    category:       { type: String, trim: true, default: null },
  },
  { _id: false }
);

// ── Sub-schema: Applicability ─────────────────────

const applicabilitySchema = new Schema(
  {
    industries:        [{ type: String, trim: true }],
    companyTypes:      [{ type: String, trim: true }],
    regions:           [{ type: String, trim: true }],
    productCategories: [{ type: String, trim: true }],
    conditions:        [{ type: String, trim: true }],
  },
  { _id: false }
);

// ── Main Regulation Schema ────────────────────────

const regulationSchema = new Schema(
  {
    // ── Identity ────────────────────────────────────
    regulationCode: {
      type:     String,
      required: [true, "Regulation code is required."],
      unique:   true,
      uppercase: true,
      trim:     true,
      index:    true,
    },

    title: {
      type:     String,
      required: [true, "Title is required."],
      trim:     true,
    },

    shortTitle: {
      type:    String,
      trim:    true,
      default: null,
    },

    // ── Jurisdiction & Classification ────────────────
    jurisdiction: {
      type:     String,
      enum:     Object.values(JURISDICTION),
      required: [true, "Jurisdiction is required."],
    },

    region: {
      type:    String,
      trim:    true,
      default: null,
    },

    regulationType: {
      type:     String,
      enum:     Object.values(REGULATION_TYPE),
      required: [true, "Regulation type is required."],
    },

    // ── Content ──────────────────────────────────────
    summary: {
      type:     String,
      required: [true, "Summary is required."],
      trim:     true,
      maxlength: [600, "Summary must not exceed 600 characters."],
    },

    description: {
      type:     String,
      required: [true, "Description is required."],
      trim:     true,
    },

    // ── Status Fields ────────────────────────────────
    regulatoryStatus: {
      type:    String,
      enum:    Object.values(REGULATORY_STATUS),
      default: REGULATORY_STATUS.ACTIVE,
    },

    status: {
      type:    String,
      enum:    ["In Force", "Upcoming", "Proposed", "Guidance"],
      default: "In Force",
    },

    category: {
      type:    String,
      trim:    true,
      default: null,
    },

    scope: {
      type:    String,
      trim:    true,
      default: null,
    },

    publicationStatus: {
      type:    String,
      enum:    Object.values(PUBLICATION_STATUS),
      default: PUBLICATION_STATUS.PUBLISHED,
    },

    officialSource: {
      type:    String,
      trim:    true,
      default: null,
    },

    // ── Source ───────────────────────────────────────
    source: {
      type:    sourceSchema,
      default: () => ({}),
    },

    // ── Structured Requirements ───────────────────────
    requirements: {
      type:    [requirementSchema],
      default: [],
    },

    // ── Applicability ────────────────────────────────
    applicability: {
      type:    applicabilitySchema,
      default: () => ({}),
    },

    // ── Classification Arrays ─────────────────────────
    affectedAreas: {
      type:    [{ type: String, enum: Object.values(AFFECTED_AREA) }],
      default: [],
    },

    industries: {
      type:    [{ type: String, enum: Object.values(INDUSTRY) }],
      default: [],
    },

    tags: {
      type:    [{ type: String, trim: true }],
      default: [],
    },

    // ── Media ────────────────────────────────────────
    coverImage: {
      type:    String,
      default: null,
    },

    // ── Versioning ───────────────────────────────────
    // Incremented on every admin update after first publication.
    // Used to ensure stale RAG chunks are replaced when content changes.
    version: {
      type:    Number,
      default: 1,
      min:     1,
    },

    // ── RAG Sync State ────────────────────────────────
    ragStatus: {
      type:    String,
      enum:    Object.values(RAG_STATUS),
      default: RAG_STATUS.NOT_REQUIRED,
    },

    ragUpdatedAt: {
      type:    Date,
      default: null,
    },
  },
  {
    timestamps: true, // createdAt & updatedAt
  }
);

// ── Indexes ───────────────────────────────────────

// Full-text search index
regulationSchema.index(
  {
    title:          "text",
    shortTitle:     "text",
    regulationCode: "text",
    summary:        "text",
    description:    "text",
    tags:           "text",
  },
  {
    weights: {
      regulationCode: 10,
      title:          8,
      shortTitle:     6,
      summary:        4,
      tags:           3,
      description:    1,
    },
    name: "regulation_text_idx",
  }
);

// Filter indexes
regulationSchema.index({ jurisdiction: 1, regulatoryStatus: 1, publicationStatus: 1 });
regulationSchema.index({ regulationType: 1, publicationStatus: 1 });
regulationSchema.index({ affectedAreas: 1 });
regulationSchema.index({ industries: 1 });
regulationSchema.index({ tags: 1 });

// ── Model Export ──────────────────────────────────

const Regulation = model("Regulation", regulationSchema);

export default Regulation;

// Re-export constants so validators/services can import from one place
export {
  REGULATION_TYPE,
  REGULATORY_STATUS,
  PUBLICATION_STATUS,
  JURISDICTION,
  AFFECTED_AREA,
  INDUSTRY,
  RAG_STATUS,
};
