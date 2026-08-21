import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/response.js";
import * as assessmentService from "./service.js";

export const createAssessment = asyncHandler(async (req, res) => {
  const data = await assessmentService.createAssessment(req.user.id, req.body);
  return successResponse(res, "Assessment created successfully.", data, 201);
});

export const getMyAssessment = asyncHandler(async (req, res) => {
  const data = await assessmentService.getMyAssessment(req.user.id);
  return successResponse(res, "Assessment fetched successfully.", data);
});

export const updateAssessment = asyncHandler(async (req, res) => {
  const data = await assessmentService.updateAssessment(req.user.id, req.body);
  return successResponse(res, "Assessment updated successfully.", data);
});

export const getAssessmentSummary = asyncHandler(async (req, res) => {
  const data = await assessmentService.getAssessmentSummary(req.user.id);
  return successResponse(res, "Assessment summary fetched successfully.", data);
});

export const getApplicableRegulations = asyncHandler(async (req, res) => {
  const data = await assessmentService.getApplicableRegulations(req.user.id);
  return successResponse(res, "Applicable regulations fetched successfully.", data);
});

export const getAssessmentProgress = asyncHandler(async (req, res) => {
  const data = await assessmentService.getAssessmentProgress(req.user.id);
  return successResponse(res, "Assessment progress calculated successfully.", data);
});

export const deleteAssessment = asyncHandler(async (req, res) => {
  const id = req.params.id || req.user.id;
  await assessmentService.deleteAssessment(id);
  return successResponse(res, "Assessment deleted successfully.");
});
