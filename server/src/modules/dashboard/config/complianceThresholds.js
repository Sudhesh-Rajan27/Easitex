// ─────────────────────────────────────────────────
//  src/modules/dashboard/config/complianceThresholds.js
//  Centralized configurable compliance thresholds & rules
// ─────────────────────────────────────────────────

export const thresholds = {
  // Renewable energy minimum percentage requirement
  renewableEnergyMinimum: 20,

  // Minimum recommended assessment completion percentage
  minimumAssessmentCompletion: 80,

  // Required ESG & Carbon reports
  requiredReports: ["ESG", "Carbon"],

  // Required certifications per industry category
  requiredCertifications: {
    GARMENTS: ["ISO9001", "GOTS", "OEKO-TEX"],
    TEXTILE:  ["ISO9001", "GRS", "OEKO-TEX"],
    APPAREL:  ["ISO9001", "GOTS", "OEKO-TEX"],
    FOOTWEAR: ["ISO9001", "HIGG"],
    GENERAL:  ["ISO9001", "ISO14001"],
  },

  // Weightings for compliance scoring sections (Total = 100)
  sectionWeights: {
    companyProfile:          10,
    manufacturing:           20,
    supplyChain:            15,
    certifications:          20,
    sustainabilityPractices: 20,
    digitalReadiness:        15,
  },

  // Deterministic mapping for applicable regulations based on export regions/countries
  regionRegulationMap: {
    EU: [
      {
        name: "Ecodesign for Sustainable Products Regulation (ESPR)",
        code: "ESPR",
        region: "EU",
        description: "Mandates durability, reusability, and environmental impact reporting for products in the EU market.",
      },
      {
        name: "Digital Product Passport Mandate",
        code: "DPP",
        region: "EU",
        description: "Requires digital traceability of product materials, origin, and environmental footprints.",
      },
      {
        name: "Corporate Sustainability Reporting Directive (CSRD)",
        code: "CSRD",
        region: "EU",
        description: "Requires detailed reporting on environmental, social, and governance (ESG) impacts.",
      },
    ],
    USA: [
      {
        name: "US Fashion Sustainability and Social Accountability Act",
        code: "US-FASHION-ACT",
        region: "USA",
        description: "Requires apparel and footwear companies to map supply chains and reduce greenhouse gas emissions.",
      },
      {
        name: "FTC Textile and Apparel Labeling Rules",
        code: "FTC-TEXTILE",
        region: "USA",
        description: "Mandates accurate fiber content labeling, country of origin, and care instructions.",
      },
    ],
    UK: [
      {
        name: "UK Environment Act & Green Claims Code",
        code: "UK-GREEN-CLAIMS",
        region: "UK",
        description: "Prevents misleading environmental claims and enforces sustainable waste management.",
      },
    ],
    INDIA: [
      {
        name: "India Extended Producer Responsibility (EPR) for Textiles",
        code: "INDIA-EPR",
        region: "INDIA",
        description: "Mandates textile manufacturers to manage end-of-life textile waste and recycling.",
      },
    ],
    GLOBAL: [
      {
        name: "ISO 14001 Environmental Management Standard",
        code: "ISO-14001",
        region: "GLOBAL",
        description: "International standard specifying requirements for an effective environmental management system.",
      },
    ],
  },
};
