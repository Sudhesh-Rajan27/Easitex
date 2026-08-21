import { generateDPPQRCode } from "./qrService.js";

/**
 * Merges Company Assessment, Compliance Dashboard, LCA Report, and Product Information
 * into a single unified Digital Product Passport (DPP).
 */
export const buildDigitalProductPassport = async (
  userInput,
  assessment = {},
  dashboard = {},
  lcaReport = {}
) => {
  const count = Math.floor(100000 + Math.random() * 900000);
  const passportNumber = userInput.passportNumber || `DPP-2026-${count}`;
  const publicUrl = `/public/passport/${passportNumber}`;

  const { qrCode } = await generateDPPQRCode(passportNumber, publicUrl);

  const materials = userInput.materials || lcaReport.rawMaterials || [
    { materialName: "GOTS Organic Cotton", percentage: 80, originCountry: "India", recycledContent: 20 },
    { materialName: "GRS Recycled Polyester", percentage: 20, originCountry: "Turkey", recycledContent: 100 },
  ];

  const suppliers = userInput.suppliers || [
    { supplierName: "Rajpal Spinning Mills", country: "India", materialSupplied: "Organic Cotton Yarn", certified: true, traceabilityLevel: "FULL" },
    { supplierName: "Egean Weaving Factory", country: "Turkey", materialSupplied: "Recycled Polyester Fiber", certified: true, traceabilityLevel: "FULL" },
  ];

  const certifications = assessment.certifications
    ? assessment.certifications.map((c) => ({
        certificateName: c,
        certificateNumber: `CERT-${c}-${Math.floor(1000 + Math.random() * 9000)}`,
        issuedBy: "Control Union / OEKO-TEX Association",
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        status: "ACTIVE",
      }))
    : [
        { certificateName: "GOTS Organic Standard", certificateNumber: "GOTS-9942", issuedBy: "Control Union", expiryDate: new Date(), status: "ACTIVE" },
        { certificateName: "ISO 14001 Environmental Management", certificateNumber: "ISO-14001-2024", issuedBy: "TÜV SÜD", expiryDate: new Date(), status: "ACTIVE" },
      ];

  return {
    passportNumber,
    version: 1,
    status: "ACTIVE",

    // Product Identity
    productName: userInput.productName || lcaReport.productName || "Organic Apparel Item",
    sku: userInput.sku || lcaReport.sku || `SKU-${count}`,
    gtin: userInput.gtin || `0${Math.floor(100000000000 + Math.random() * 900000000000)}`,
    category: userInput.category || lcaReport.productCategory || "Textiles & Apparel",
    brand: userInput.brand || assessment.companyName || "EasiTex Certified",
    description: userInput.description || "Certified sustainable apparel with full supply chain traceability and ESPR DPP compliance.",
    productImage: userInput.productImage || "",
    countryOfOrigin: userInput.countryOfOrigin || assessment.country || "Germany",

    // Manufacturer Information
    companyName: assessment.companyName || "EcoFab Apparel Gmbh",
    manufacturerAddress: assessment.headquarters || "Frankfurt, Germany",
    contactEmail: assessment.website || "compliance@easitex.com",
    website: assessment.website || "https://easitex-compliance.com",

    // Material & Process Information
    materials,
    manufacturingFacility: assessment.manufacturingFacilities ? `${assessment.manufacturingFacilities} Facility` : "Facility #1 - Frankfurt",
    productionDate: new Date(),
    manufacturingProcesses: assessment.manufacturingProcesses || ["Knitting", "Weaving", "Eco-Dyeing"],
    batchNumber: userInput.batchNumber || `BATCH-2026-${Math.floor(100 + Math.random() * 900)}`,

    // Traceability
    suppliers,

    // Sustainability Information (Auto-populated from LCA Report)
    carbonFootprint: lcaReport.carbonFootprint || 1.11,
    waterFootprint: lcaReport.waterFootprint || 564,
    energyConsumption: lcaReport.energyConsumption || 12.6,
    wasteGeneration: lcaReport.wasteGeneration || 0.03,
    impactRating: lcaReport.impactScore || "LOW",

    // Certifications
    certifications,

    // Compliance Information (Auto-populated from Compliance Dashboard)
    applicableRegulations: dashboard.applicableRegulations
      ? dashboard.applicableRegulations.map((r) =>
          typeof r === "string" ? r : (r.regulationName || r.regulation || r.code || "ESPR")
        )
      : ["ESPR", "CSRD", "DPP", "FTC-TEXTILE"],
    overallComplianceScore: dashboard.overallScore || 87,
    complianceStatus: dashboard.status || "COMPLIANT",

    // Circularity
    repairable: userInput.repairable !== undefined ? userInput.repairable : true,
    recyclable: userInput.recyclable !== undefined ? userInput.recyclable : true,
    recycledContent: userInput.recycledContent || lcaReport.recycledMaterialPercentage || 20,
    reuseInstructions: userInput.reuseInstructions || "Wash at 30°C and air dry to prolong garment life.",
    disposalInstructions: userInput.disposalInstructions || "Deposit at certified textile recycling points.",

    // QR Code Metadata
    qrCode,
    publicUrl,
  };
};
