import asyncHandler from "../../utils/asyncHandler.js";
import { successResponse } from "../../utils/response.js";
import * as dppService from "./service.js";

export const generatePassport = asyncHandler(async (req, res) => {
  const data = await dppService.generatePassport(req.user.id, req.body);
  return successResponse(res, "Digital Product Passport generated successfully.", data, 201);
});

export const getMyPassports = asyncHandler(async (req, res) => {
  const data = await dppService.getMyPassports(req.user.id);
  return successResponse(res, "Digital Product Passports fetched successfully.", data);
});

export const getPassportById = asyncHandler(async (req, res) => {
  const data = await dppService.getPassportById(req.user.id, req.params.id);
  return successResponse(res, "Digital Product Passport fetched successfully.", data);
});

export const updatePassport = asyncHandler(async (req, res) => {
  const data = await dppService.updatePassport(req.user.id, req.params.id, req.body);
  return successResponse(res, "Digital Product Passport updated successfully.", data);
});

export const deletePassport = asyncHandler(async (req, res) => {
  await dppService.deletePassport(req.user.id, req.params.id);
  return successResponse(res, "Digital Product Passport deleted successfully.");
});

export const regeneratePassport = asyncHandler(async (req, res) => {
  const data = await dppService.regeneratePassport(req.user.id, req.params.id);
  return successResponse(res, "Digital Product Passport regenerated successfully.", data);
});

export const generateQRCode = asyncHandler(async (req, res) => {
  const data = await dppService.generateQRCode(req.user.id, req.params.id);
  return successResponse(res, "Digital Product Passport QR Code generated successfully.", data);
});

export const getPublicPassport = asyncHandler(async (req, res) => {
  const passNum = req.params.passportNumber || req.params.id;
  console.log("🔍 getPublicPassport executed for passportNumber:", passNum);
  const data = await dppService.getPublicPassport(passNum);
  return successResponse(res, "Public Digital Product Passport fetched successfully.", data);
});
