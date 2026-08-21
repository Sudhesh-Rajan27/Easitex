// ─────────────────────────────────────────────────
//  src/modules/lca/calculators/transportCalculator.js
//  Transportation Carbon Component Calculator
// ─────────────────────────────────────────────────

import { emissionFactors } from "../config/emissionFactors.js";

/**
 * Calculates transportation carbon footprint in kg CO2e.
 * Formula: Cargo Weight (kg) * Distance (km) * Transport Factor (kg CO2e / kg-km)
 *
 * @param {number} weightKg
 * @param {number} distanceKm
 * @param {string} mode - e.g. "ROAD_TRUCK", "SEA_SHIP", "AIR_FREIGHT", "RAIL_TRAIN"
 * @returns {number} Transport emissions in kg CO2e
 */
export const calculateTransportCO2 = (weightKg = 0, distanceKm = 0, mode = "ROAD_TRUCK") => {
  const normMode = (mode || "ROAD_TRUCK").toUpperCase();
  const factor = emissionFactors.transportation[normMode] || emissionFactors.transportation.ROAD_TRUCK;

  const co2 = weightKg * distanceKm * factor;
  return Math.round(co2 * 1000) / 1000; // Round to 3 decimal places
};
