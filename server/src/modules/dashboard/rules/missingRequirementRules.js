// ─────────────────────────────────────────────────
//  src/modules/dashboard/rules/missingRequirementRules.js
//  Structured Missing Requirements Rule Engine
// ─────────────────────────────────────────────────

import { thresholds } from "../config/complianceThresholds.js";

/**
 * Evaluates missing compliance requirements and returns structured objects.
 * Designed for reuse across Compliance Dashboard and 90-Day Action Plan.
 *
 * @param {object} assessment
 * @param {Array<string>} missingCertifications
 * @returns {Array<{ code: string, title: string, severity: string, category: string, description: string }>}
 */
export const evaluateMissingRequirements = (assessment, missingCertifications = []) => {
  const missing = [];

  // ESG Report rule
  if (!assessment.hasESGReport) {
    missing.push({
      code: "MISSING_ESG_REPORT",
      title: "Prepare ESG Report",
      severity: "HIGH",
      category: "Reporting",
      description: "Your organization has not published an Environmental, Social, and Governance (ESG) report.",
    });
  }

  // Carbon Footprint Report rule
  if (!assessment.hasCarbonReport) {
    missing.push({
      code: "MISSING_CARBON_REPORT",
      title: "Prepare Carbon Footprint Report",
      severity: "HIGH",
      category: "Reporting",
      description: "Annual Scope 1, 2 & 3 greenhouse gas carbon emission calculations and reports are missing.",
    });
  }

  // Traceability rule
  if (!assessment.hasTraceability) {
    missing.push({
      code: "MISSING_TRACEABILITY",
      title: "Implement Supply Chain Traceability",
      severity: "HIGH",
      category: "Supply Chain",
      description: "Supply chain mapping and material origin tracking systems are not currently active.",
    });
  }

  // Renewable energy minimum rule
  const minRenewable = thresholds.renewableEnergyMinimum;
  if ((assessment.renewableEnergyPercentage || 0) < minRenewable) {
    missing.push({
      code: "LOW_RENEWABLE_ENERGY",
      title: `Increase Renewable Energy Usage (Minimum ${minRenewable}%)`,
      severity: "MEDIUM",
      category: "Energy",
      description: `Current renewable energy ratio is ${(assessment.renewableEnergyPercentage || 0)}%, below the minimum required threshold of ${minRenewable}%.`,
    });
  }

  // Missing certifications rule
  if (missingCertifications && missingCertifications.length > 0) {
    missing.push({
      code: "MISSING_CERTIFICATIONS",
      title: `Obtain Required Certifications: ${missingCertifications.join(", ")}`,
      severity: "HIGH",
      category: "Certifications",
      description: `The following required industry certifications are missing from your profile: ${missingCertifications.join(", ")}.`,
    });
  }

  // Digital Product Passport rule
  if (!assessment.hasDigitalProductPassport) {
    missing.push({
      code: "MISSING_DPP",
      title: "Prepare for Digital Product Passport (DPP) Compliance",
      severity: "MEDIUM",
      category: "Digital",
      description: "Digital Product Passport infrastructure required for upcoming EU regulations is missing.",
    });
  }

  return missing;
};
