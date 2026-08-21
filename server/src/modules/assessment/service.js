import Assessment from "./model.js";
import ApiError from "../../utils/ApiError.js";
import mongoose from "mongoose";

const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

/**
 * Calculates completion percentage based on populated fields.
 */
export const calculateCompletionPercentage = (data) => {
  const fields = [
    "companyName", "industry", "businessType", "country", "headquarters", "employeeCount",
    "annualRevenue", "website", "companyDescription", "manufacturingFacilities", "productionVolume",
    "primaryEnergySource", "waterManagement", "wasteManagement", "chemicalManagement", "recyclingProgram",
    "waterReductionGoal", "wasteReductionGoal"
  ];

  const arrayFields = [
    "productsManufactured", "rawMaterials", "supplierCountries", "exportCountries",
    "manufacturingProcesses", "carbonReductionInitiatives", "certifications", "markets", "sustainabilityObjectives"
  ];

  let completed = 0;
  const total = fields.length + arrayFields.length;

  fields.forEach((f) => {
    if (data[f] !== undefined && data[f] !== null && data[f] !== "") completed++;
  });

  arrayFields.forEach((af) => {
    if (Array.isArray(data[af]) && data[af].length > 0) completed++;
  });

  const percentage = Math.round((completed / total) * 100);
  return { completionPercentage: percentage, completedFields: completed, totalFields: total };
};

/**
 * Automatically determines legal regulatory scope based on export countries and markets.
 */
export const determineApplicableRegulations = (data) => {
  const regs = new Set(["ISO-14001"]);
  const exports = (data.exportCountries || []).map((c) => String(c).toUpperCase());
  const markets = (data.markets || []).map((m) => String(m).toUpperCase());
  const allDestinations = [...exports, ...markets];

  const hasEU = allDestinations.some((d) => ["EU", "GERMANY", "FRANCE", "ITALY", "SPAIN", "EUROPE"].includes(d));
  const hasUSA = allDestinations.some((d) => ["USA", "US", "UNITED STATES", "AMERICA"].includes(d));
  const hasUK = allDestinations.some((d) => ["UK", "UNITED KINGDOM", "ENGLAND"].includes(d));

  if (hasEU || allDestinations.length === 0) {
    regs.add("ESPR");
    regs.add("CSRD");
    regs.add("DPP");
  }
  if (hasUSA) {
    regs.add("US-FASHION-ACT");
    regs.add("FTC-TEXTILE");
  }
  if (hasUK) {
    regs.add("UK-EPR");
  }

  return Array.from(regs);
};

export const createAssessment = async (userId, data) => {
  const existing = await Assessment.findOne({ userId });
  if (existing) {
    throw new ApiError(
      409,
      "An assessment already exists for your organization. Please update your existing assessment using PUT /api/company-assessment."
    );
  }

  delete data.userId;
  delete data._id;

  const { completionPercentage } = calculateCompletionPercentage(data);
  const applicableRegulations = determineApplicableRegulations(data);
  const status = completionPercentage >= 80 ? "COMPLETED" : "IN_PROGRESS";

  const assessment = await Assessment.create({
    ...data,
    userId,
    completionPercentage,
    applicableRegulations,
    assessmentStatus: status,
    version: 1,
    lastUpdated: new Date(),
  });

  return sanitize(assessment);
};

export const getMyAssessment = async (userId) => {
  const assessment = await Assessment.findOne({ userId })
    .populate("userId", "fullName email role")
    .lean();

  if (!assessment) {
    throw new ApiError(
      404,
      "No assessment found for your organization. Please create an assessment first."
    );
  }

  return assessment;
};

export const updateAssessment = async (userId, data) => {
  const existing = await Assessment.findOne({ userId });
  if (!existing) {
    throw new ApiError(
      404,
      "No assessment found for your organization. Please create an assessment first."
    );
  }

  delete data.userId;
  delete data._id;
  delete data.version;

  const mergedData = { ...existing.toObject(), ...data };
  const { completionPercentage } = calculateCompletionPercentage(mergedData);
  const applicableRegulations = determineApplicableRegulations(mergedData);
  const status = completionPercentage >= 80 ? "COMPLETED" : "IN_PROGRESS";
  const newVersion = (existing.version || 1) + 1;

  const updated = await Assessment.findOneAndUpdate(
    { userId },
    {
      $set: {
        ...data,
        completionPercentage,
        applicableRegulations,
        assessmentStatus: status,
        version: newVersion,
        lastUpdated: new Date(),
      },
    },
    { returnDocument: "after", runValidators: true }
  ).populate("userId", "fullName email role");

  return sanitize(updated);
};

export const getAssessmentSummary = async (userId) => {
  const assessment = await Assessment.findOne({ userId }).select(
    "companyName industry country completionPercentage assessmentStatus applicableRegulations lastUpdated version"
  );

  if (!assessment) {
    return {
      completionPercentage: 0,
      assessmentStatus: "NOT_STARTED",
      applicableRegulations: ["ESPR", "CSRD", "DPP"],
    };
  }

  return {
    companyName: assessment.companyName,
    industry: assessment.industry,
    country: assessment.country,
    completionPercentage: assessment.completionPercentage,
    assessmentStatus: assessment.assessmentStatus,
    applicableRegulations: assessment.applicableRegulations,
    lastUpdated: assessment.lastUpdated,
    version: assessment.version,
  };
};

export const getApplicableRegulations = async (userId) => {
  const assessment = await Assessment.findOne({ userId }).select("applicableRegulations exportCountries markets");
  if (!assessment) {
    return { applicableRegulations: ["ESPR", "CSRD", "DPP"] };
  }
  return { applicableRegulations: assessment.applicableRegulations };
};

export const getAssessmentProgress = async (userId) => {
  const assessment = await Assessment.findOne({ userId });
  if (!assessment) {
    return { completionPercentage: 0, completedFields: 0, totalFields: 27, remainingPercentage: 100 };
  }

  const { completionPercentage, completedFields, totalFields } = calculateCompletionPercentage(assessment.toObject());
  return {
    completionPercentage,
    completedFields,
    totalFields,
    remainingPercentage: 100 - completionPercentage,
    status: assessment.assessmentStatus,
  };
};

export const deleteAssessment = async (idOrUserId) => {
  let deleted = null;
  if (mongoose.Types.ObjectId.isValid(idOrUserId)) {
    deleted = await Assessment.findByIdAndDelete(idOrUserId);
  }
  if (!deleted) {
    deleted = await Assessment.findOneAndDelete({ userId: idOrUserId });
  }
  if (!deleted) {
    throw new ApiError(404, "Assessment not found.");
  }
};
