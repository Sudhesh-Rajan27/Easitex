// ─────────────────────────────────────────────────
//  src/modules/dpp/generator/schemaMapper.js
//  Schema mapper merging inputs, assessment, LCA & regulations
// ─────────────────────────────────────────────────

/**
 * Merges user inputs, company assessment, LCA report, and applicable regulations into a clean DPP data payload.
 *
 * @param {object} userInput
 * @param {object} assessment
 * @param {object} lcaReport
 * @param {Array<object>} regulations
 * @returns {object} Formatted passportData
 */
export const mapToPassportData = (userInput, assessment, lcaReport, regulations = []) => {
  return {
    // Company Information
    companyName: assessment.companyName,
    companyLocation: assessment.headquarters,

    // Product Information
    productName: userInput.productName,
    productCategory: userInput.productCategory || lcaReport.productCategory || assessment.industry,
    productDescription: userInput.productDescription,
    batchNumber: userInput.batchNumber,
    manufacturingDate: userInput.manufacturingDate,
    countryOfOrigin: userInput.countryOfOrigin,

    // Material Information
    materialComposition: userInput.materialComposition,
    recycledContentPercentage: userInput.recycledContentPercentage || 0,

    // Manufacturing
    manufacturingFacility: assessment.companyName + " Facility (" + assessment.headquarters + ")",
    manufacturingProcess: assessment.manufacturingProcess || [],

    // Environmental Data
    carbonFootprint: lcaReport.carbonEmissionKgCO2e || 0,
    waterConsumption: lcaReport.waterConsumptionLitres || 0,
    energyConsumption: lcaReport.energyImpact || 0,

    // Certifications
    certifications: assessment.certifications || [],

    // Compliance
    applicableRegulations: regulations,
  };
};
