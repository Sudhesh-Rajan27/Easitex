// ─────────────────────────────────────────────────
//  src/modules/dashboard/rules/regulationRules.js
//  Deterministic rule engine to determine applicable regulations
// ─────────────────────────────────────────────────

import { thresholds } from "../config/complianceThresholds.js";

/**
 * Determines applicable regulations for a company based on deterministic rules:
 * Industry + Export Countries + Headquarters Location.
 *
 * @param {object} assessment
 * @returns {Array<object>} List of applicable regulation objects
 */
export const determineApplicableRegulations = (assessment) => {
  const map = thresholds.regionRegulationMap;
  const applicableMap = new Map();

  const exportList = (assessment.exportCountries || []).map((c) => c.toUpperCase());
  const hq = (assessment.headquarters || "").toUpperCase();

  // Helper to add regulations from a region
  const addRegion = (regionKey) => {
    const regs = map[regionKey] || [];
    regs.forEach((reg) => {
      if (!applicableMap.has(reg.code)) {
        applicableMap.set(reg.code, reg);
      }
    });
  };

  // Always applicable: GLOBAL regulations
  addRegion("GLOBAL");

  // Check EU export or HQ
  const isEU = exportList.some(
    (c) =>
      c.includes("EU") ||
      c.includes("EUROPE") ||
      c.includes("GERMANY") ||
      c.includes("FRANCE") ||
      c.includes("ITALY") ||
      c.includes("SPAIN") ||
      c.includes("NETHERLANDS")
  ) || hq.includes("EU") || hq.includes("EUROPE");

  if (isEU) {
    addRegion("EU");
  }

  // Check USA export or HQ
  const isUSA = exportList.some(
    (c) => c.includes("USA") || c.includes("US") || c.includes("UNITED STATES") || c.includes("AMERICA")
  ) || hq.includes("USA") || hq.includes("US");

  if (isUSA) {
    addRegion("USA");
  }

  // Check UK export or HQ
  const isUK = exportList.some(
    (c) => c.includes("UK") || c.includes("UNITED KINGDOM") || c.includes("BRITAIN")
  ) || hq.includes("UK") || hq.includes("BRITAIN");

  if (isUK) {
    addRegion("UK");
  }

  // Check India export or HQ
  const isIndia = exportList.some((c) => c.includes("INDIA")) || hq.includes("INDIA");

  if (isIndia) {
    addRegion("INDIA");
  }

  return Array.from(applicableMap.values());
};
