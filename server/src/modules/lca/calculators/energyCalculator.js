// ─────────────────────────────────────────────────
//  src/modules/lca/calculators/energyCalculator.js
//  Energy Impact & Carbon Component Calculator
// ─────────────────────────────────────────────────

import { emissionFactors } from "../config/emissionFactors.js";

/**
 * Calculates energy footprint in Megajoules (MJ) and electricity carbon emissions in kg CO2e.
 *
 * @param {number} electricityKWh
 * @returns {{ energyMJ: number, electricityCO2: number }}
 */
export const calculateEnergyImpact = (electricityKWh = 0) => {
  const gridFactor = emissionFactors.electricity.GRID;
  const mjPerKWh  = emissionFactors.electricity.ENERGY_MJ_PER_KWH;

  const energyMJ     = Math.round(electricityKWh * mjPerKWh * 100) / 100;
  const electricityCO2 = Math.round(electricityKWh * gridFactor * 1000) / 1000;

  return {
    energyMJ,
    electricityCO2,
  };
};
