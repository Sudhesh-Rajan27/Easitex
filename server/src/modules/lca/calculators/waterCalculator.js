// ─────────────────────────────────────────────────
//  src/modules/lca/calculators/waterCalculator.js
//  Water Impact Footprint Calculator
// ─────────────────────────────────────────────────

import { emissionFactors } from "../config/emissionFactors.js";

/**
 * Calculates water footprint in Litres.
 *
 * @param {number} waterLitres
 * @returns {number} Water impact in Litres
 */
export const calculateWaterImpact = (waterLitres = 0) => {
  const factor = emissionFactors.water.IMPACT_PER_LITRE;
  return Math.round(waterLitres * factor * 100) / 100;
};
