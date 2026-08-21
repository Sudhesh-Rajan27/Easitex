import { EMISSION_FACTORS, ISO_THRESHOLDS } from "./lcaStandards.js";

/**
 * Executes ISO 14040/14044 calculation methodology for a given product input.
 */
export const calculateProductLCA = (data) => {
  const weightKg = Number(data.weight || 0.25);
  const materials = data.rawMaterials || [];
  const electricityKWh = Number(data.electricityConsumption || 5.0);
  const waterLitres = Number(data.waterConsumption || 450);
  const fuelLitres = Number(data.fuelConsumption || 0);
  const wasteKg = Number(data.wasteGenerated || 0.05);
  const pkgWeightKg = Number(data.packagingWeight || 0.02);

  // 1. Raw Materials Stage Impact
  let rawMaterialCO2 = 0;
  let rawMaterialWater = 0;
  let rawMaterialEnergy = weightKg * 15; // MJ

  if (materials.length > 0) {
    materials.forEach((mat) => {
      const matName = (mat.materialName || "").toUpperCase();
      const pct = (mat.percentage || 100) / 100;
      const factor = EMISSION_FACTORS.MATERIALS[matName] || 6.5;
      const waterFactor = EMISSION_FACTORS.WATER_FACTORS[matName] || 1500;

      rawMaterialCO2 += weightKg * pct * factor;
      rawMaterialWater += weightKg * pct * waterFactor;
    });
  } else {
    rawMaterialCO2 = weightKg * 6.5;
    rawMaterialWater = weightKg * 1500;
  }

  // 2. Manufacturing Stage Impact
  const isRenewable = (data.energySource || "").toLowerCase().includes("renewable") || (data.energySource || "").toLowerCase().includes("solar");
  const elecFactor = isRenewable ? EMISSION_FACTORS.ENERGY.RENEWABLE_SOLAR_KWH : EMISSION_FACTORS.ENERGY.GRID_ELECTRICITY_KWH;
  
  const mfgCO2 = electricityKWh * elecFactor + fuelLitres * EMISSION_FACTORS.ENERGY.DIESEL_LITRE;
  const mfgWater = waterLitres;
  const mfgEnergy = electricityKWh * 3.6; // 1 kWh = 3.6 MJ

  // 3. Transportation Stage Impact
  let transportCO2 = 0;
  const transports = data.transportation || [];
  if (transports.length > 0) {
    transports.forEach((tr) => {
      const mode = (tr.transportMode || "Truck").toUpperCase();
      const dist = Number(tr.distance || 100);
      const factor = EMISSION_FACTORS.TRANSPORT[mode] || 0.12;
      transportCO2 += (weightKg / 1000) * dist * factor;
    });
  } else {
    transportCO2 = (weightKg / 1000) * 500 * EMISSION_FACTORS.TRANSPORT.TRUCK;
  }
  const transportEnergy = transportCO2 * 12; // MJ estimate

  // 4. Packaging Stage Impact
  const pkgMaterialName = (data.packagingMaterial || "PLASTIC").toUpperCase();
  const pkgFactor = EMISSION_FACTORS.PACKAGING[pkgMaterialName] || 2.5;
  const pkgCO2 = pkgWeightKg * pkgFactor;
  const pkgWater = pkgWeightKg * 20;
  const pkgEnergy = pkgWeightKg * 10;

  // 5. End of Life & Upcycling / Repairability Impact
  const landfillPct = (data.landfillPercentage || 30) / 100;
  const upcyclablePct = (data.upcyclablePercentage || 25) / 100;
  const repairability = Number(data.repairabilityRating || 8);

  // Upcycling and high repairability offset End-of-Life carbon footprint by diverting virgin waste
  const upcyclingCredit = weightKg * upcyclablePct * 0.35;
  const repairCredit = (repairability / 10) * 0.15;
  const eolCO2 = Math.max(0.02, weightKg * landfillPct * 0.45 - upcyclingCredit - repairCredit);
  const eolWater = 0;
  const eolEnergy = weightKg * 0.5;

  // Totals
  const carbonFootprint = Math.round((rawMaterialCO2 + mfgCO2 + transportCO2 + pkgCO2 + eolCO2) * 100) / 100;
  const waterFootprint = Math.round(rawMaterialWater + mfgWater + pkgWater);
  const energyConsumption = Math.round((rawMaterialEnergy + mfgEnergy + transportEnergy + pkgEnergy + eolEnergy) * 100) / 100;
  const wasteGeneration = Math.round((wasteKg + pkgWeightKg) * 1000) / 1000;

  // Overall Impact Score
  let impactScore = "LOW";
  if (carbonFootprint > ISO_THRESHOLDS.IMPACT_MEDIUM_CO2) impactScore = "HIGH";
  else if (carbonFootprint > ISO_THRESHOLDS.IMPACT_LOW_CO2) impactScore = "MEDIUM";

  // Stage Breakdown
  const breakdown = {
    rawMaterials: {
      carbon: Math.round(rawMaterialCO2 * 100) / 100,
      water: Math.round(rawMaterialWater),
      energy: Math.round(rawMaterialEnergy * 100) / 100,
    },
    manufacturing: {
      carbon: Math.round(mfgCO2 * 100) / 100,
      water: Math.round(mfgWater),
      energy: Math.round(mfgEnergy * 100) / 100,
    },
    transportation: {
      carbon: Math.round(transportCO2 * 100) / 100,
      water: 0,
      energy: Math.round(transportEnergy * 100) / 100,
    },
    packaging: {
      carbon: Math.round(pkgCO2 * 100) / 100,
      water: Math.round(pkgWater),
      energy: Math.round(pkgEnergy * 100) / 100,
    },
    endOfLife: {
      carbon: Math.round(eolCO2 * 100) / 100,
      water: 0,
      energy: Math.round(eolEnergy * 100) / 100,
    },
  };

  // Improvement Opportunities & Upcyclability/Repairability Guidance
  const improvementOpportunities = [];
  if (rawMaterialCO2 > mfgCO2) {
    improvementOpportunities.push("Increase Recycled Cotton or GRS Organic Fiber percentage to lower material carbon footprint");
  }
  if (!isRenewable) {
    improvementOpportunities.push("Transition manufacturing electricity to Onsite Rooftop Solar PV or Green PPA");
  }
  if (upcyclablePct * 100 < 30) {
    improvementOpportunities.push("Design product trim & scrap for upcycling into secondary high-value textile products");
  }
  if (repairability < 7) {
    improvementOpportunities.push("Enhance garment repairability index with reinforced seams and modular replacement trim");
  }
  improvementOpportunities.push("Optimize packaging material to 100% Post-Consumer Recycled (PCR) polybags");

  return {
    carbonFootprint,
    waterFootprint,
    energyConsumption,
    wasteGeneration,
    impactScore,
    breakdown,
    improvementOpportunities,
  };
};
