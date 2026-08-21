// ─────────────────────────────────────────────────
//  src/modules/knowledge/model.js
//  Knowledge Hub — Mongoose schema (Phase 9 spec)
// ─────────────────────────────────────────────────

import mongoose from "mongoose";

const { Schema, model } = mongoose;

// ── Enums / Constants ─────────────────────────────

export const CONTENT_TYPES = Object.freeze({
  EDUCATIONAL_ARTICLE: "EDUCATIONAL_ARTICLE",
  GUIDE:               "GUIDE",
  FAQ:                 "FAQ",
  GLOSSARY:            "GLOSSARY",
  CASE_STUDY:          "CASE_STUDY",
  CHECKLIST:           "CHECKLIST",
});

export const KNOWLEDGE_CATEGORIES = Object.freeze({
  SUSTAINABILITY:          "SUSTAINABILITY",
  ESG:                     "ESG",
  COMPLIANCE:              "COMPLIANCE",
  REGULATIONS:             "REGULATIONS",
  LCA:                     "LCA",
  DIGITAL_PRODUCT_PASSPORT:"DIGITAL_PRODUCT_PASSPORT",
  TEXTILE_CERTIFICATIONS:  "TEXTILE_CERTIFICATIONS",
  CIRCULAR_ECONOMY:        "CIRCULAR_ECONOMY",
  SUPPLY_CHAIN:            "SUPPLY_CHAIN",
  GENERAL:                 "GENERAL",
});

export const ARTICLE_STATUS = Object.freeze({
  DRAFT:     "DRAFT",
  PUBLISHED: "PUBLISHED",
  ARCHIVED:  "ARCHIVED",
});

export const RAG_STATUS = Object.freeze({
  PENDING: "PENDING",
  INDEXED: "INDEXED",
  FAILED:  "FAILED",
});

// ── Schema ────────────────────────────────────────

const sourceSchema = new Schema({
  sourceType: { type: String, required: true },
  name: { type: String, required: true },
  url: { type: String, required: true },
  documentTitle: { type: String, default: null },
  publicationDate: { type: Date, default: null },
  description: { type: String, default: null },
});

const knowledgeArticleSchema = new Schema(
  {
    title: {
      type:     String,
      required: [true, "Title is required."],
      trim:     true,
      maxlength: [200, "Title must not exceed 200 characters."],
    },

    slug: {
      type:      String,
      required:  true,
      unique:    true,
      lowercase: true,
      trim:      true,
      index:     true,
    },

    summary: {
      type:     String,
      required: [true, "Summary is required."],
      trim:     true,
      maxlength: [600, "Summary must not exceed 600 characters."],
    },

    // Full article body — stored as Markdown; rendered on client
    content: {
      type:     String,
      required: [true, "Content is required."],
    },

    contentType: {
      type:    String,
      enum:    Object.values(CONTENT_TYPES),
      default: CONTENT_TYPES.EDUCATIONAL_ARTICLE,
      index:   true,
    },

    category: {
      type:     String,
      enum:     Object.values(KNOWLEDGE_CATEGORIES),
      required: [true, "Category is required."],
      index:    true,
    },

    tags: [{ type: String, trim: true }],

    // Relative path from project root, e.g. /uploads/knowledge-hub/abc123.jpg
    coverImage: {
      type:    String,
      default: null,
    },

    // Reference to the ADMIN user who authored the article
    authorId: {
      type:     Schema.Types.ObjectId,
      ref:      "User",
      required: [true, "Author is required."],
    },

    // ── Content lifecycle ──────────────────────────
    status: {
      type:    String,
      enum:    Object.values(ARTICLE_STATUS),
      default: ARTICLE_STATUS.DRAFT,
      index:   true,
    },

    publishedAt: {
      type:    Date,
      default: null,
    },

    // Incremented each time a PUBLISHED article's content is updated
    version: {
      type:    Number,
      default: 1,
      min:     1,
    },

    // Estimated reading time (minutes) — auto-calculated from content
    readingTime: {
      type:    Number,
      default: 1,
      min:     1,
    },

    // ── RAG Synchronisation ────────────────────────
    ragStatus: {
      type:    String,
      enum:    Object.values(RAG_STATUS),
      default: RAG_STATUS.PENDING,
    },

    ragUpdatedAt: {
      type:    Date,
      default: null,
    },

    sources: [sourceSchema],
  },
  {
    timestamps: true, // createdAt + updatedAt
  }
);

// ── Indexes ───────────────────────────────────────

// Full-text search index with field weights
knowledgeArticleSchema.index(
  { title: "text", summary: "text", content: "text", tags: "text" },
  { weights: { title: 10, summary: 5, tags: 3, content: 1 }, name: "knowledge_text_idx" }
);

// Fast filtering by status + category + contentType
knowledgeArticleSchema.index({ status: 1, category: 1, contentType: 1 });
knowledgeArticleSchema.index({ publishedAt: -1 });

// ── Model ─────────────────────────────────────────

const KnowledgeArticle = model("KnowledgeArticle", knowledgeArticleSchema);

export default KnowledgeArticle;
