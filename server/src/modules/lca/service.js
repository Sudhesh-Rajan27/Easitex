import LCAReport from "./model.js";
import ApiError from "../../utils/ApiError.js";
import { calculateProductLCA } from "./lcaCalculator.js";

const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

export const createLCAReport = async (userId, data) => {
  delete data.userId;
  delete data._id;

  const lcaResults = calculateProductLCA(data);

  const report = await LCAReport.create({
    ...data,
    userId,
    ...lcaResults,
  });

  return sanitize(report);
};

export const getMyLCAReports = async (userId) => {
  return await LCAReport.find({ userId }).sort({ createdAt: -1 }).lean();
};

export const getLCAReportById = async (userId, reportId) => {
  const report = await LCAReport.findOne({ _id: reportId, userId }).lean();
  if (!report) {
    throw new ApiError(404, "LCA report not found.");
  }
  return report;
};

export const updateLCAReport = async (userId, reportId, data) => {
  const existing = await LCAReport.findOne({ _id: reportId, userId });
  if (!existing) {
    throw new ApiError(404, "LCA report not found.");
  }

  delete data.userId;
  delete data._id;

  const mergedData = { ...existing.toObject(), ...data };
  const lcaResults = calculateProductLCA(mergedData);

  const updated = await LCAReport.findOneAndUpdate(
    { _id: reportId, userId },
    { $set: { ...data, ...lcaResults, updatedAt: new Date() } },
    { returnDocument: "after", runValidators: true }
  );

  return sanitize(updated);
};

export const deleteLCAReport = async (userId, reportId) => {
  const deleted = await LCAReport.findOneAndDelete({ _id: reportId, userId });
  if (!deleted) {
    throw new ApiError(404, "LCA report not found.");
  }
};

export const compareLCAReports = async (userId, reportIds = []) => {
  let reports = [];
  if (Array.isArray(reportIds) && reportIds.length > 0) {
    reports = await LCAReport.find({ _id: { $in: reportIds }, userId }).lean();
  } else {
    reports = await LCAReport.find({ userId }).limit(4).lean();
  }

  return reports.map((r) => ({
    reportId: r._id,
    productName: r.productName,
    productCategory: r.productCategory,
    carbonFootprint: r.carbonFootprint,
    waterFootprint: r.waterFootprint,
    energyConsumption: r.energyConsumption,
    impactScore: r.impactScore,
    breakdown: r.breakdown,
  }));
};

export const getLCASummary = async (userId) => {
  const reports = await LCAReport.find({ userId }).lean();
  if (reports.length === 0) {
    return {
      totalProducts: 0,
      averageCarbonFootprint: 0,
      averageWaterUsage: 0,
      averageEnergyUsage: 0,
      averageImpactScore: "LOW",
    };
  }

  const totalProducts = reports.length;
  const avgCarbon =
    Math.round((reports.reduce((sum, r) => sum + (r.carbonFootprint || 0), 0) / totalProducts) * 100) / 100;
  const avgWater = Math.round(reports.reduce((sum, r) => sum + (r.waterFootprint || 0), 0) / totalProducts);
  const avgEnergy =
    Math.round((reports.reduce((sum, r) => sum + (r.energyConsumption || 0), 0) / totalProducts) * 10) / 10;

  let score = "LOW";
  if (avgCarbon > 8.5) score = "HIGH";
  else if (avgCarbon > 4.0) score = "MEDIUM";

  return {
    totalProducts,
    averageCarbonFootprint: avgCarbon,
    averageWaterUsage: avgWater,
    averageEnergyUsage: avgEnergy,
    averageImpactScore: score,
  };
};
