// ─────────────────────────────────────────────────
//  src/modules/dashboard/rules/scoringRules.js
//  Weighted compliance scoring & completion calculator
// ─────────────────────────────────────────────────

import { thresholds } from "../config/complianceThresholds.js";

/**
 * Calculates section-by-section weighted scores and total overall compliance score.
 *
 * Section Weights (Total = 100 Points):
 *   • Company Profile: 10
 *   • Manufacturing: 20
 *   • Supply Chain: 15
 *   • Certifications: 20
 *   • Sustainability Practices: 20
 *   • Digital Readiness: 15
 *
 * @param {object} assessment - Mongoose assessment document or plain object
 * @returns {{ overallCompliance: number, completionPercentage: number, sectionScores: object }}
 */
export const calculateScoring = (assessment) => {
  const weights = thresholds.sectionWeights;

  // ── 1. Company Profile (10 pts) ─────────────────
  let profileScore = 0;
  if (assessment.companyName) profileScore += 2;
  if (assessment.businessType) profileScore += 2;
  if (assessment.industry) profileScore += 2;
  if (assessment.headquarters) profileScore += 2;
  if (assessment.employeeCount > 0) profileScore += 1;
  if (assessment.website) profileScore += 1;

  // ── 2. Manufacturing (20 pts) ────────────────────
  let mfgScore = 0;
  if (assessment.manufacturingProcess?.length > 0) mfgScore += 5;
  if (assessment.energySources?.length > 0) mfgScore += 5;
  if (assessment.annualElectricityConsumption > 0) mfgScore += 3;
  if (assessment.annualWaterConsumption > 0) mfgScore += 3;
  if (assessment.wasteManagement) mfgScore += 4;

  // ── 3. Supply Chain (15 pts) ─────────────────────
  let scScore = 0;
  if (assessment.supplierCount > 0) scScore += 5;
  if (assessment.supplierCountries?.length > 0) scScore += 5;
  if (assessment.transportationModes?.length > 0) scScore += 5;

  // ── 4. Certifications (20 pts) ───────────────────
  let certScore = 0;
  const certCount = assessment.certifications?.length || 0;
  // Up to 10 pts for having certifications (3.33 pts per cert, max 10)
  certScore += Math.min(10, Math.round(certCount * 3.33));
  if (assessment.hasESGReport) certScore += 5;
  if (assessment.hasCarbonReport) certScore += 5;

  // ── 5. Sustainability Practices (20 pts) ─────────
  let sustScore = 0;
  const renewableRatio = Math.min(1, (assessment.renewableEnergyPercentage || 0) / 100);
  sustScore += Math.round(renewableRatio * 8); // Max 8 pts
  if (assessment.waterRecycling) sustScore += 4;
  if (assessment.wasteRecycling) sustScore += 4;
  if (assessment.carbonReductionInitiatives?.length > 0) sustScore += 4;

  // ── 6. Digital Readiness (15 pts) ────────────────
  let digitalScore = 0;
  if (assessment.hasERP) digitalScore += 5;
  if (assessment.hasTraceability) digitalScore += 5;
  if (assessment.hasDigitalProductPassport) digitalScore += 5;

  // Total weighted compliance score (max 100)
  const overallCompliance = Math.min(
    100,
    Math.round(profileScore + mfgScore + scScore + certScore + sustScore + digitalScore)
  );

  // ── Completion Percentage Calculation ───────────
  const trackedFields = [
    assessment.companyName,
    assessment.businessType,
    assessment.industry,
    assessment.headquarters,
    assessment.website,
    assessment.employeeCount,
    assessment.primaryProducts?.length,
    assessment.productCategories?.length,
    assessment.exportCountries?.length,
    assessment.manufacturingProcess?.length,
    assessment.energySources?.length,
    assessment.annualElectricityConsumption,
    assessment.annualWaterConsumption,
    assessment.wasteManagement,
    assessment.supplierCount,
    assessment.supplierCountries?.length,
    assessment.transportationModes?.length,
    assessment.certifications?.length,
    assessment.hasESGReport,
    assessment.hasCarbonReport,
    assessment.renewableEnergyPercentage,
    assessment.waterRecycling,
    assessment.wasteRecycling,
    assessment.carbonReductionInitiatives?.length,
    assessment.hasERP,
    assessment.hasTraceability,
    assessment.hasDigitalProductPassport,
  ];

  const filledCount = trackedFields.filter((val) => {
    if (val === null || val === undefined) return false;
    if (typeof val === "number") return true;
    if (typeof val === "boolean") return true;
    if (typeof val === "string") return val.trim().length > 0;
    return Boolean(val);
  }).length;

  const completionPercentage = Math.min(
    100,
    Math.round((filledCount / trackedFields.length) * 100)
  );

  return {
    overallCompliance,
    completionPercentage,
    sectionScores: {
      companyProfile: profileScore,
      manufacturing: mfgScore,
      supplyChain: scScore,
      certifications: certScore,
      sustainabilityPractices: sustScore,
      digitalReadiness: digitalScore,
    },
  };
};
