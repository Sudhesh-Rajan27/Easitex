import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/response.js";
import * as contributorService from "./service.js";

export const requestAccess = asyncHandler(async (req, res) => {
  const data = await contributorService.requestContributorAccess(req.user.id, req.body);
  return successResponse(res, "Contributor access requested successfully.", data, 201);
});

export const listRequests = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;
  const data = await contributorService.listContributorRequests({
    page: page ? parseInt(page, 10) : 1,
    limit: limit ? parseInt(limit, 10) : 20,
    status,
  });
  return successResponse(res, "Contributor requests fetched successfully.", data);
});

export const getRequestById = asyncHandler(async (req, res) => {
  const data = await contributorService.getContributorRequestById(req.params.id);
  return successResponse(res, "Contributor request details fetched successfully.", data);
});

export const approveRequest = asyncHandler(async (req, res) => {
  const data = await contributorService.approveContributorRequest(
    req.params.id,
    req.user.id,
    req.body.adminNotes
  );
  return successResponse(res, "Contributor request approved successfully.", data);
});

export const rejectRequest = asyncHandler(async (req, res) => {
  const data = await contributorService.rejectContributorRequest(
    req.params.id,
    req.user.id,
    req.body.adminNotes
  );
  return successResponse(res, "Contributor request rejected successfully.", data);
});

export const suspendRequest = asyncHandler(async (req, res) => {
  const data = await contributorService.suspendContributorRequest(
    req.params.id,
    req.user.id,
    req.body.adminNotes
  );
  return successResponse(res, "Contributor request suspended successfully.", data);
});

export const revokeStatus = asyncHandler(async (req, res) => {
  await contributorService.revokeContributorStatus(
    req.params.userId,
    req.user.id,
    req.body.adminNotes
  );
  return successResponse(res, "Contributor privileges revoked successfully.");
});

export const getMyRequest = asyncHandler(async (req, res) => {
  const data = await contributorService.getLatestUserRequest(req.user.id);
  return successResponse(res, "Latest contributor request fetched successfully.", data);
});

export const getStatus = asyncHandler(async (req, res) => {
  const data = await contributorService.getContributorStatus(req.user.id);
  return successResponse(res, "Contributor status fetched successfully.", data);
});
