// ─────────────────────────────────────────────────
//  src/modules/lca/calculators/impactCalculator.js
//  Impact Score Categorization Engine
// ─────────────────────────────────────────────────

import { emissionFactors } from "../config/emissionFactors.js";

/**
 * Categorizes total carbon footprint into LOW, MEDIUM, or HIGH environmental impact.
 *
 * @param {number} totalCarbonCO2e
 * @returns {"LOW"|"MEDIUM"|"HIGH"}
 */
export const calculateImpactScore = (totalCarbonCO2e = 0) => {
  const { LOW_MAX, MEDIUM_MAX } = emissionFactors.impactThresholds;

  if (totalCarbonCO2e <= LOW_MAX) {
    return "LOW";
  }

  if (totalCarbonCO2e <= MEDIUM_MAX) {
    return "MEDIUM";
  }

  return "HIGH";
};
