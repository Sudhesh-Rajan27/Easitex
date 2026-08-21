import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/response.js";
import * as actionPlanService from "./service.js";

export const generateActionPlan = asyncHandler(async (req, res) => {
  const data = await actionPlanService.generateActionPlan(req.user.id);
  return successResponse(res, "90-Day Action Plan generated successfully.", data, 201);
});

export const getActionPlan = asyncHandler(async (req, res) => {
  const data = await actionPlanService.getActionPlan(req.user.id);
  return successResponse(res, "90-Day Action Plan fetched successfully.", data);
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;
  const data = await actionPlanService.updateTaskStatus(req.user.id, taskId, status, req.user.fullName || "User");
  return successResponse(res, `Task '${taskId}' updated to '${status}'.`, data);
});

export const updateEntirePlan = asyncHandler(async (req, res) => {
  const data = await actionPlanService.updateEntirePlan(req.user.id, req.body);
  return successResponse(res, "90-Day Action Plan updated successfully.", data);
});

export const regenerateActionPlan = asyncHandler(async (req, res) => {
  const data = await actionPlanService.regenerateActionPlan(req.user.id);
  return successResponse(res, "90-Day Action Plan regenerated successfully.", data);
});

export const getProgressSummary = asyncHandler(async (req, res) => {
  const data = await actionPlanService.getProgressSummary(req.user.id);
  return successResponse(res, "Action plan progress summary fetched successfully.", data);
});

export const getUpcomingTasks = asyncHandler(async (req, res) => {
  const data = await actionPlanService.getUpcomingTasks(req.user.id);
  return successResponse(res, "Upcoming tasks fetched successfully.", data);
});
