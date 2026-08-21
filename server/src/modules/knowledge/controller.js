// ─────────────────────────────────────────────────
//  src/modules/knowledge/controller.js
//  HTTP handlers — thin layer, delegates to service (Phase 9)
// ─────────────────────────────────────────────────

import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse, errorResponse } from "../../utils/response.js";
import * as knowledgeService from "./service.js";
import { listArticlesSchema } from "./validator.js";

// ─────────────────────────────────────────────────
//  PUBLIC CONTROLLERS
// ─────────────────────────────────────────────────

/**
 * GET /api/knowledge-hub/articles
 * List PUBLISHED articles with pagination, search, and filtering.
 */
export const listArticles = asyncHandler(async (req, res) => {
  const result = listArticlesSchema.safeParse(req.query);
  if (!result.success) {
    const errors = (result.error.issues ?? []).map((i) => ({
      field:   i.path.join(".") || "query",
      message: i.message,
    }));
    return errorResponse(res, "Invalid query parameters.", 400, errors);
  }

  const { articles, pagination } = await knowledgeService.listArticles(result.data);
  return res.status(200).json({
    success:    true,
    message:    "Articles fetched successfully.",
    data:       articles,
    pagination,
  });
});

/**
 * GET /api/knowledge-hub/articles/:slug
 * Return a single PUBLISHED article by its URL slug.
 */
export const getArticleBySlug = asyncHandler(async (req, res) => {
  const data = await knowledgeService.getArticleBySlug(req.params.slug);
  return successResponse(res, "Article fetched successfully.", data);
});

/**
 * GET /api/knowledge-hub/articles/:id/related
 * Return related published articles (category / tags / content type).
 */
export const getRelatedArticles = asyncHandler(async (req, res) => {
  const data = await knowledgeService.getRelatedArticles(req.params.id);
  return successResponse(res, "Related articles fetched successfully.", data);
});

// ─────────────────────────────────────────────────
//  ADMIN CONTROLLERS
// ─────────────────────────────────────────────────

/**
 * GET /api/knowledge-hub/admin/articles
 * Admin — list ALL articles (DRAFT + PUBLISHED + ARCHIVED).
 */
export const adminListArticles = asyncHandler(async (req, res) => {
  // Reuse the same list validator but allow status filter
  const page        = Math.max(1, parseInt(req.query.page, 10)  || 1);
  const limit       = Math.min(Math.max(1, parseInt(req.query.limit, 10) || 20), 50);
  const search      = req.query.search || undefined;
  const status      = req.query.status || undefined;
  const category    = req.query.category || undefined;
  const contentType = req.query.contentType || undefined;

  const { articles, pagination } = await knowledgeService.listAllArticles({
    page, limit, search, status, category, contentType,
  });

  return res.status(200).json({
    success:    true,
    message:    "Articles fetched successfully.",
    data:       articles,
    pagination,
  });
});

/**
 * GET /api/knowledge-hub/admin/articles/:id
 * Admin — get any article by ID (regardless of status).
 */
export const adminGetArticle = asyncHandler(async (req, res) => {
  const data = await knowledgeService.getArticleById(req.params.id);
  return successResponse(res, "Article fetched successfully.", data);
});

/**
 * POST /api/knowledge-hub/admin/articles
 * Admin — create a new article (starts as DRAFT).
 * Body validated by validate(createArticleSchema) middleware.
 * Optional cover image in req.file.
 */
export const createArticle = asyncHandler(async (req, res) => {
  const data = await knowledgeService.createArticle(req.body, req.user.id, req.file);
  return successResponse(res, "Article created successfully.", data, 201);
});

/**
 * PUT /api/knowledge-hub/admin/articles/:id
 * Admin — update an existing article.
 * Body validated by validate(updateArticleSchema).
 */
export const updateArticle = asyncHandler(async (req, res) => {
  const data = await knowledgeService.updateArticle(req.params.id, req.body, req.file);
  return successResponse(res, "Article updated successfully.", data);
});

/**
 * PUT /api/knowledge-hub/admin/articles/:id/publish
 * Admin — publish an article and trigger RAG indexing.
 */
export const publishArticle = asyncHandler(async (req, res) => {
  const data = await knowledgeService.publishArticle(req.params.id);
  return successResponse(res, "Article published successfully.", data);
});

/**
 * PUT /api/knowledge-hub/admin/articles/:id/archive
 * Admin — archive an article. Removes it from public view and RAG.
 */
export const archiveArticle = asyncHandler(async (req, res) => {
  const data = await knowledgeService.archiveArticle(req.params.id);
  return successResponse(res, "Article archived successfully.", data);
});

/**
 * DELETE /api/knowledge-hub/admin/articles/:id
 * Admin — hard-delete an article. Prefer archiving where possible.
 */
export const deleteArticle = asyncHandler(async (req, res) => {
  await knowledgeService.deleteArticle(req.params.id);
  return successResponse(res, "Article deleted successfully.");
});
