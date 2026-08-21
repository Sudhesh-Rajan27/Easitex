import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/response.js";
import * as moderationService from "./service.js";

export const getSummary = asyncHandler(async (_req, res) => {
  const data = await moderationService.getModerationSummary();
  return successResponse(res, "Moderation summary fetched successfully.", data);
});

export const getLogs = asyncHandler(async (req, res) => {
  const { page, limit, entityType, action, performedBy } = req.query;
  const data = await moderationService.listModerationLogs({
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
    entityType,
    action,
    performedBy,
  });
  return successResponse(res, "Moderation logs fetched successfully.", data);
});
