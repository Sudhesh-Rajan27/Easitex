import Assessment from "../assessment/model.js";
import ComplianceDashboard from "./model.js";
import Regulation from "../regulation/model.js";
import ApiError from "../../utils/ApiError.js";
import { evaluateComplianceRules } from "./ruleEngine.js";

const sanitize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.__v;
  return obj;
};

export const generateComplianceDashboard = async (userId) => {
  const assessment = await Assessment.findOne({ userId }).lean();
  if (!assessment) {
    throw new ApiError(
      404,
      "No assessment found for your organization. Please complete your company assessment first to generate the compliance dashboard."
    );
  }

  // Fetch all published regulations from Database (including Admin-added regulations)
  const dbRegulations = await Regulation.find({ publicationStatus: "PUBLISHED" }).lean();

  const evaluationResult = evaluateComplianceRules(assessment, dbRegulations);

  const dashboard = await ComplianceDashboard.findOneAndUpdate(
    { userId },
    {
      $set: {
        userId,
        assessmentId: assessment._id,
        ...evaluationResult,
        lastUpdated: new Date(),
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true }
  ).populate("userId", "fullName email companyName");

  return sanitize(dashboard);
};

export const getComplianceDashboard = async (userId) => {
  // Always evaluate against current assessment and active published regulations in Regulation Center
  return await generateComplianceDashboard(userId);
};

export const refreshComplianceDashboard = async (userId) => {
  return await generateComplianceDashboard(userId);
};

export const getSummary = async (userId) => {
  const dashboard = await getComplianceDashboard(userId);
  return {
    overallScore: dashboard.overallScore,
    status: dashboard.status,
    completionPercentage: dashboard.completionPercentage,
    totalRequirements: dashboard.totalRequirements,
    completedRequirements: dashboard.completedRequirements,
    pendingRequirements: dashboard.pendingRequirements,
    highPriorityItems: dashboard.highPriorityItems,
    lastUpdated: dashboard.lastUpdated,
  };
};

export const getRegulations = async (userId) => {
  const dashboard = await getComplianceDashboard(userId);
  return dashboard.applicableRegulations;
};

export const getMissingRequirements = async (userId) => {
  const dashboard = await getComplianceDashboard(userId);
  return dashboard.missingRequirements;
};

export const getStrengths = async (userId) => {
  const dashboard = await getComplianceDashboard(userId);
  return dashboard.strengths;
};

export const getImprovementAreas = async (userId) => {
  const dashboard = await getComplianceDashboard(userId);
  return dashboard.improvementAreas;
};

export const deleteDashboard = async (userId) => {
  await ComplianceDashboard.findOneAndDelete({ userId });
};
