// ─────────────────────────────────────────────────
//  src/modules/lca/calculators/carbonCalculator.js
//  Overall Carbon Footprint Aggregator
// ─────────────────────────────────────────────────

import { emissionFactors } from "../config/emissionFactors.js";
import { calculateEnergyImpact } from "./energyCalculator.js";
import { calculateTransportCO2 } from "./transportCalculator.js";

/**
 * Calculates total product lifecycle carbon footprint (kg CO2e).
 * Sum = Raw Material CO2 + Electricity CO2 + Transport CO2 + Packaging CO2
 *
 * @param {object} input
 * @returns {{ totalCarbonCO2e: number, breakdown: object, energyMJ: number, transportCO2: number }}
 */
export const calculateCarbonFootprint = (input) => {
  const {
    rawMaterial,
    rawMaterialWeightKg = 0,
    electricityConsumptionKWh = 0,
    waterConsumptionLitres = 0,
    transportationMode,
    transportationDistanceKm = 0,
    packagingMaterial = "PLASTIC",
    packagingWeightKg = 0,
  } = input;

  // 1. Raw Material Carbon
  const normMat = (rawMaterial || "COTTON").toUpperCase();
  const matFactor = emissionFactors.rawMaterials[normMat] || emissionFactors.rawMaterials.GENERAL_TEXTILE;
  const rawMaterialCO2 = Math.round(rawMaterialWeightKg * matFactor * 1000) / 1000;

  // 2. Electricity Carbon & Energy MJ
  const { energyMJ, electricityCO2 } = calculateEnergyImpact(electricityConsumptionKWh);

  // 3. Transportation Carbon (cargo weight = material weight + packaging weight)
  const totalCargoWeightKg = rawMaterialWeightKg + packagingWeightKg;
  const transportCO2 = calculateTransportCO2(
    totalCargoWeightKg,
    transportationDistanceKm,
    transportationMode
  );

  // 4. Packaging Carbon
  const normPkg = (packagingMaterial || "PLASTIC").toUpperCase();
  const pkgFactor = emissionFactors.packaging[normPkg] || emissionFactors.packaging.PLASTIC;
  const packagingCO2 = Math.round(packagingWeightKg * pkgFactor * 1000) / 1000;

  // Total Carbon Emissions
  const totalCarbonCO2e = Math.round((rawMaterialCO2 + electricityCO2 + transportCO2 + packagingCO2) * 100) / 100;

  return {
    totalCarbonCO2e,
    energyMJ,
    transportCO2,
    breakdown: {
      rawMaterialCO2,
      electricityCO2,
      transportCO2,
      packagingCO2,
    },
  };
};
