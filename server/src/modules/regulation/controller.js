// ─────────────────────────────────────────────────
//  src/modules/regulation/controller.js
//  HTTP request handlers — Regulation Center (Phase 10)
// ─────────────────────────────────────────────────

import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse, errorResponse } from "../../utils/response.js";
import * as regulationService from "./service.js";
import { listRegulationsSchema } from "./validator.js";

// ─────────────────────────────────────────────────
//  PUBLIC CONTROLLERS
// ─────────────────────────────────────────────────

/**
 * GET /api/regulations
 * List published regulations with pagination, search, and filtering.
 */
export const listRegulations = asyncHandler(async (req, res) => {
  const result = listRegulationsSchema.safeParse(req.query);
  if (!result.success) {
    const errors = (result.error.issues ?? []).map((i) => ({
      field:   i.path.join(".") || "query",
      message: i.message,
    }));
    return errorResponse(res, "Invalid query parameters.", 400, errors);
  }

  const { regulations, pagination } = await regulationService.listRegulations(result.data);
  return res.status(200).json({
    success:    true,
    message:    "Regulations fetched successfully.",
    data:       regulations,
    pagination,
  });
});

/**
 * GET /api/regulations/:code
 * Fetch a single published regulation by its regulation code.
 */
export const getRegulationByCode = asyncHandler(async (req, res) => {
  const data = await regulationService.getRegulationByCode(req.params.code);
  return successResponse(res, "Regulation fetched successfully.", data);
});

/**
 * GET /api/regulations/:code/related
 * Fetch related published regulations (by jurisdiction, areas, tags).
 */
export const getRelatedRegulations = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 5, 10);
  const data = await regulationService.getRelatedRegulations(req.params.code, limit);
  return successResponse(res, "Related regulations fetched successfully.", data);
});

// ─────────────────────────────────────────────────
//  ADMIN CONTROLLERS
// ─────────────────────────────────────────────────

/**
 * POST /api/regulations [Admin]
 * Create a new regulation record (starts as DRAFT).
 */
export const createRegulation = asyncHandler(async (req, res) => {
  const data = await regulationService.createRegulation(req.body);
  return successResponse(res, "Regulation created successfully.", data, 201);
});

/**
 * GET /api/regulations/admin/:id [Admin]
 * Fetch any regulation by MongoDB ID (regardless of publication status).
 */
export const adminGetRegulation = asyncHandler(async (req, res) => {
  const data = await regulationService.getRegulationById(req.params.id);
  return successResponse(res, "Regulation fetched successfully.", data);
});

/**
 * PUT /api/regulations/:id [Admin]
 * Update a regulation. Increments version and triggers RAG re-index if published.
 */
export const updateRegulation = asyncHandler(async (req, res) => {
  const data = await regulationService.updateRegulation(req.params.id, req.body);
  return successResponse(res, "Regulation updated successfully.", data);
});

/**
 * PUT /api/regulations/:id/publish [Admin]
 * Publish a regulation. Enforces source presence. Triggers RAG indexing.
 */
export const publishRegulation = asyncHandler(async (req, res) => {
  const data = await regulationService.publishRegulation(req.params.id);
  return successResponse(res, "Regulation published successfully.", data);
});

/**
 * PUT /api/regulations/:id/archive [Admin]
 * Archive a regulation. Hides from public; removes from ChromaDB.
 */
export const archiveRegulation = asyncHandler(async (req, res) => {
  const data = await regulationService.archiveRegulation(req.params.id);
  return successResponse(res, "Regulation archived successfully.", data);
});

/**
 * DELETE /api/regulations/:id [Admin]
 * Hard-delete a regulation from MongoDB and ChromaDB.
 * Prefer archiving where possible.
 */
export const deleteRegulation = asyncHandler(async (req, res) => {
  await regulationService.deleteRegulation(req.params.id);
  return successResponse(res, "Regulation deleted successfully.");
});

/**
 * POST /api/regulations/admin/migrate [Admin]
 * Idempotent migration: sets publicationStatus on legacy regulation documents
 * that were created under the old schema (Phase < 10) where this field is absent.
 */
export const migrateToPhase10 = asyncHandler(async (req, res) => {
  const result = await regulationService.migrateToPhase10();
  return successResponse(res, "Migration completed.", result);
});
