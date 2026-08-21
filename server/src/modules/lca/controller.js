import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/response.js";
import * as lcaService from "./service.js";

export const createLCAReport = asyncHandler(async (req, res) => {
  const data = await lcaService.createLCAReport(req.user.id, req.body);
  return successResponse(res, "LCA report created successfully.", data, 201);
});

export const getMyLCAReports = asyncHandler(async (req, res) => {
  const data = await lcaService.getMyLCAReports(req.user.id);
  return successResponse(res, "LCA reports fetched successfully.", data);
});

export const getLCAReportById = asyncHandler(async (req, res) => {
  const data = await lcaService.getLCAReportById(req.user.id, req.params.id);
  return successResponse(res, "LCA report fetched successfully.", data);
});

export const updateLCAReport = asyncHandler(async (req, res) => {
  const data = await lcaService.updateLCAReport(req.user.id, req.params.id, req.body);
  return successResponse(res, "LCA report updated successfully.", data);
});

export const deleteLCAReport = asyncHandler(async (req, res) => {
  await lcaService.deleteLCAReport(req.user.id, req.params.id);
  return successResponse(res, "LCA report deleted successfully.");
});

export const compareLCAReports = asyncHandler(async (req, res) => {
  const ids = req.query.ids ? String(req.query.ids).split(",") : [];
  const data = await lcaService.compareLCAReports(req.user.id, ids);
  return successResponse(res, "LCA reports comparison generated successfully.", data);
});

export const getLCASummary = asyncHandler(async (req, res) => {
  const data = await lcaService.getLCASummary(req.user.id);
  return successResponse(res, "LCA summary metrics fetched successfully.", data);
});
