// ─────────────────────────────────────────────────
//  src/modules/dashboard/rules/recommendationRules.js
//  Structured Recommendation Rule Engine
// ─────────────────────────────────────────────────

/**
 * Generates action-oriented recommendations as structured objects.
 * Designed for reuse across Compliance Dashboard and 90-Day Action Plan.
 *
 * @param {object} assessment
 * @returns {Array<{ code: string, title: string, severity: string, category: string, description: string }>}
 */
export const evaluateRecommendations = (assessment) => {
  const recommendations = [];

  // Water recycling recommendation
  if (!assessment.waterRecycling) {
    recommendations.push({
      code: "RECOM_WATER_RECYCLING",
      title: "Implement Water Recycling System",
      severity: "HIGH",
      category: "Water",
      description: "Install closed-loop water treatment and recycling infrastructure to minimize freshwater consumption.",
    });
  }

  // Waste recycling recommendation
  if (!assessment.wasteRecycling) {
    recommendations.push({
      code: "RECOM_WASTE_RECYCLING",
      title: "Improve Waste Recycling Practices",
      severity: "MEDIUM",
      category: "Waste",
      description: "Implement textile scrap and industrial waste sorting to achieve zero-waste-to-landfill status.",
    });
  }

  // Digital Product Passport recommendation
  if (!assessment.hasDigitalProductPassport) {
    recommendations.push({
      code: "RECOM_IMPLEMENT_DPP",
      title: "Implement Digital Product Passport",
      severity: "HIGH",
      category: "Digital",
      description: "Adopt DPP QR code tagging and data management to comply with upcoming EU ESPR requirements.",
    });
  }

  // Multi-country supply chain traceability recommendation
  const supplierCountriesCount = (assessment.supplierCountries || []).length;
  if (supplierCountriesCount > 3 && !assessment.hasTraceability) {
    recommendations.push({
      code: "RECOM_SUPPLY_CHAIN_TRACEABILITY",
      title: "Implement Supply Chain Traceability",
      severity: "HIGH",
      category: "Supply Chain",
      description: "With suppliers in over 3 countries, multi-tier chain-of-custody tracking is essential for compliance.",
    });
  }

  // Renewable energy recommendation
  if ((assessment.renewableEnergyPercentage || 0) < 50) {
    recommendations.push({
      code: "RECOM_RENEWABLE_ENERGY_TARGET",
      title: "Transition to Higher Renewable Energy Adoption (Target 50%+)",
      severity: "MEDIUM",
      category: "Energy",
      description: "Expand solar rooftop capacity and PPA agreements to achieve at least 50% renewable energy reliance.",
    });
  }

  // ERP recommendation
  if (!assessment.hasERP) {
    recommendations.push({
      code: "RECOM_ADOPT_ERP",
      title: "Adopt Enterprise Resource Planning (ERP) System",
      severity: "LOW",
      category: "Digital",
      description: "Integrate ERP software to streamline resource tracking, compliance auditing, and ESG data collection.",
    });
  }

  return recommendations;
};
