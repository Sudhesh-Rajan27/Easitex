import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/response.js";
import * as dashboardService from "./service.js";

export const generateDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.generateComplianceDashboard(req.user.id);
  return successResponse(res, "Compliance dashboard generated successfully.", data, 201);
});

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.getComplianceDashboard(req.user.id);
  return successResponse(res, "Compliance dashboard fetched successfully.", data);
});

export const refreshDashboard = asyncHandler(async (req, res) => {
  const data = await dashboardService.refreshComplianceDashboard(req.user.id);
  return successResponse(res, "Compliance dashboard refreshed successfully.", data);
});

export const getSummary = asyncHandler(async (req, res) => {
  const data = await dashboardService.getSummary(req.user.id);
  return successResponse(res, "Compliance dashboard summary fetched successfully.", data);
});

export const getRegulations = asyncHandler(async (req, res) => {
  const data = await dashboardService.getRegulations(req.user.id);
  return successResponse(res, "Applicable regulations fetched successfully.", data);
});

export const getMissingRequirements = asyncHandler(async (req, res) => {
  const data = await dashboardService.getMissingRequirements(req.user.id);
  return successResponse(res, "Missing requirements fetched successfully.", data);
});

export const getStrengths = asyncHandler(async (req, res) => {
  const data = await dashboardService.getStrengths(req.user.id);
  return successResponse(res, "Strengths fetched successfully.", data);
});

export const getImprovementAreas = asyncHandler(async (req, res) => {
  const data = await dashboardService.getImprovementAreas(req.user.id);
  return successResponse(res, "Improvement areas fetched successfully.", data);
});
