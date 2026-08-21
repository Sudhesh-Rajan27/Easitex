import mongoose from "mongoose";
import DigitalProductPassport from "./model.js";
import Assessment from "../assessment/model.js";
import LCAReport from "../lca/model.js";
import ComplianceDashboard from "../dashboard/model.js";
import ApiError from "../../utils/ApiError.js";
import { buildDigitalProductPassport } from "./passportBuilder.js";
import { generateDPPQRCode } from "./qrService.js";

const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

export const generatePassport = async (userId, userInput) => {
  delete userInput.userId;
  delete userInput._id;

  const assessment = (await Assessment.findOne({ userId }).lean()) || {};
  const lcaReport = (await LCAReport.findOne({ userId }).sort({ createdAt: -1 }).lean()) || {};
  const dashboard = (await ComplianceDashboard.findOne({ userId }).lean()) || {};

  const passportPayload = await buildDigitalProductPassport(
    userInput,
    assessment,
    dashboard,
    lcaReport
  );

  const passport = await DigitalProductPassport.create({
    userId,
    assessmentId: assessment._id || null,
    lcaReportId: lcaReport._id || null,
    dashboardId: dashboard._id || null,
    ...passportPayload,
  });

  return sanitize(passport);
};

export const getMyPassports = async (userId) => {
  return await DigitalProductPassport.find({ userId }).sort({ createdAt: -1 }).lean();
};

export const getPassportById = async (userId, idOrPassportId) => {
  let passport = null;
  if (mongoose.Types.ObjectId.isValid(idOrPassportId)) {
    passport = await DigitalProductPassport.findOne({ _id: idOrPassportId, userId }).lean();
  }
  if (!passport) {
    passport = await DigitalProductPassport.findOne({ passportNumber: idOrPassportId, userId }).lean();
  }
  if (!passport) {
    throw new ApiError(404, "Digital Product Passport not found.");
  }
  return passport;
};

export const updatePassport = async (userId, idOrPassportId, data) => {
  delete data.userId;
  delete data._id;

  let query = { passportNumber: idOrPassportId, userId };
  if (mongoose.Types.ObjectId.isValid(idOrPassportId)) {
    const existing = await DigitalProductPassport.findOne({ _id: idOrPassportId, userId });
    if (existing) query = { _id: idOrPassportId, userId };
  }

  const passport = await DigitalProductPassport.findOneAndUpdate(
    query,
    { $set: { ...data, updatedAt: new Date() } },
    { returnDocument: "after", runValidators: true }
  );

  if (!passport) {
    throw new ApiError(404, "Digital Product Passport not found.");
  }

  return sanitize(passport);
};

export const deletePassport = async (userId, idOrPassportId) => {
  let deleted = null;
  if (mongoose.Types.ObjectId.isValid(idOrPassportId)) {
    deleted = await DigitalProductPassport.findOneAndDelete({ _id: idOrPassportId, userId });
  }
  if (!deleted) {
    deleted = await DigitalProductPassport.findOneAndDelete({ passportNumber: idOrPassportId, userId });
  }
  if (!deleted) {
    throw new ApiError(404, "Digital Product Passport not found.");
  }
};

export const regeneratePassport = async (userId, idOrPassportId) => {
  const existing = await getPassportById(userId, idOrPassportId);

  const assessment = (await Assessment.findOne({ userId }).lean()) || {};
  const lcaReport = (await LCAReport.findOne({ userId }).sort({ createdAt: -1 }).lean()) || {};
  const dashboard = (await ComplianceDashboard.findOne({ userId }).lean()) || {};

  const freshPayload = await buildDigitalProductPassport(
    { ...existing, passportNumber: existing.passportNumber },
    assessment,
    dashboard,
    lcaReport
  );

  const updated = await DigitalProductPassport.findOneAndUpdate(
    { _id: existing._id },
    {
      $set: {
        ...freshPayload,
        version: (existing.version || 1) + 1,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );

  return sanitize(updated);
};

export const generateQRCode = async (userId, idOrPassportId) => {
  const passport = await getPassportById(userId, idOrPassportId);
  const qrMeta = await generateDPPQRCode(passport.passportNumber, passport.publicUrl);

  await DigitalProductPassport.updateOne(
    { _id: passport._id },
    { $set: { qrCode: qrMeta.qrCode, publicUrl: qrMeta.publicUrl } }
  );

  return qrMeta;
};

/**
 * PUBLIC UNAUTHENTICATED ENDPOINT: Used by consumers scanning QR code.
 * Exposes clean product identity, materials, LCA summary, certifications, and circularity.
 * NEVER exposes confidential internal financial or operational data.
 */
export const getPublicPassport = async (passportNumber) => {
  if (!passportNumber) {
    throw new ApiError(400, "Passport number is required.");
  }
  const cleanPassNum = String(passportNumber).trim();
  const passport = await DigitalProductPassport.findOne({ passportNumber: cleanPassNum }).lean();

  if (!passport) {
    throw new ApiError(404, `Digital Product Passport '${cleanPassNum}' not found or link has expired.`);
  }

  if (!passport) {
    throw new ApiError(404, "Digital Product Passport not found or link has expired.");
  }

  return {
    passportNumber: passport.passportNumber,
    productName: passport.productName,
    sku: passport.sku,
    gtin: passport.gtin,
    category: passport.category,
    brand: passport.brand,
    description: passport.description,
    productImage: passport.productImage,
    countryOfOrigin: passport.countryOfOrigin,

    companyName: passport.companyName,
    manufacturerAddress: passport.manufacturerAddress,
    website: passport.website,

    materials: passport.materials,
    manufacturingFacility: passport.manufacturingFacility,
    productionDate: passport.productionDate,
    batchNumber: passport.batchNumber,
    suppliers: passport.suppliers,

    sustainabilityMetrics: {
      carbonFootprint: passport.carbonFootprint,
      waterFootprint: passport.waterFootprint,
      energyConsumption: passport.energyConsumption,
      wasteGeneration: passport.wasteGeneration,
      impactRating: passport.impactRating,
    },

    certifications: passport.certifications,
    complianceStatus: passport.complianceStatus,
    applicableRegulations: passport.applicableRegulations,

    circularity: {
      repairable: passport.repairable,
      recyclable: passport.recyclable,
      recycledContent: passport.recycledContent,
      reuseInstructions: passport.reuseInstructions,
      disposalInstructions: passport.disposalInstructions,
    },

    qrCode: passport.qrCode,
    publicUrl: passport.publicUrl,
  };
};
