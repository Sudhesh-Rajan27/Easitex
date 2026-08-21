import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/response.js";
import * as insightSubmissionService from "./service.js";

export const create = asyncHandler(async (req, res) => {
  const data = await insightSubmissionService.createSubmission(req.user.id, req.body);
  return successResponse(res, "Insight submission created successfully.", data, 201);
});

export const listMy = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;
  const data = await insightSubmissionService.listOwnSubmissions(req.user.id, {
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 10,
    status,
  });
  return successResponse(res, "My insight submissions fetched successfully.", data);
});

export const getById = asyncHandler(async (req, res) => {
  const data = await insightSubmissionService.getSubmissionById(req.params.id, req.user);
  return successResponse(res, "Insight submission details fetched successfully.", data);
});

export const update = asyncHandler(async (req, res) => {
  const data = await insightSubmissionService.updateOwnSubmission(
    req.params.id,
    req.user.id,
    req.body
  );
  return successResponse(res, "Insight submission updated successfully.", data);
});

// ── Admin Handlers ──

export const adminListAll = asyncHandler(async (req, res) => {
  const { page, limit, status, contentType, author, search } = req.query;
  const data = await insightSubmissionService.listAllSubmissions({
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
    status,
    contentType,
    author,
    search,
  });
  return successResponse(res, "All insight submissions fetched successfully.", data);
});

export const adminGetById = asyncHandler(async (req, res) => {
  const data = await insightSubmissionService.getSubmissionById(req.params.id, req.user);
  return successResponse(res, "Insight submission details fetched successfully.", data);
});

export const adminApprove = asyncHandler(async (req, res) => {
  const data = await insightSubmissionService.approveSubmission(
    req.params.id,
    req.user.id,
    req.body.adminNotes
  );
  return successResponse(res, "Insight submission approved successfully.", data);
});

export const adminReject = asyncHandler(async (req, res) => {
  const data = await insightSubmissionService.rejectSubmission(
    req.params.id,
    req.user.id,
    req.body.adminNotes
  );
  return successResponse(res, "Insight submission rejected successfully.", data);
});

export const adminArchive = asyncHandler(async (req, res) => {
  const data = await insightSubmissionService.archiveSubmission(
    req.params.id,
    req.user.id,
    req.body.adminNotes
  );
  return successResponse(res, "Insight submission archived successfully.", data);
});

export const adminDelete = asyncHandler(async (req, res) => {
  await insightSubmissionService.deleteSubmission(req.params.id, req.user.id);
  return successResponse(res, "Insight submission deleted successfully.");
});

export const adminVerifySource = asyncHandler(async (req, res) => {
  const { id, sourceIndex } = req.params;
  const data = await insightSubmissionService.verifySource(
    id,
    parseInt(sourceIndex, 10),
    req.user.id
  );
  return successResponse(res, "Source verified successfully.", data);
});

export const adminRejectSource = asyncHandler(async (req, res) => {
  const { id, sourceIndex } = req.params;
  const data = await insightSubmissionService.rejectSource(
    id,
    parseInt(sourceIndex, 10),
    req.user.id,
    req.body.reason
  );
  return successResponse(res, "Source rejected successfully.", data);
});

export const adminRetriggerIndex = asyncHandler(async (req, res) => {
  const data = await insightSubmissionService.retriggerRAGIndex(req.params.id, req.user.id);
  return successResponse(res, "RAG indexing retriggered successfully.", data);
});
