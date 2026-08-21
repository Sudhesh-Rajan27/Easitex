import mongoose from "mongoose";
import Regulation from "../modules/regulation/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

const masterRegulations = [
  {
    regulationCode: "EU-2024-ESPR",
    title: "Ecodesign for Sustainable Products Regulation",
    shortTitle: "ESPR",
    status: "In Force",
    regulationType: "REGULATION",
    regulatoryStatus: "ACTIVE",
    publicationStatus: "PUBLISHED",
    jurisdiction: "EU",
    category: "Ecodesign / Product Sustainability",
    scope: "Framework for sustainability requirements for products placed on the EU market.",
    summary: "Establishes an EU framework for improving product sustainability, circularity, durability, resource efficiency and product information.",
    description: "The Ecodesign for Sustainable Products Regulation (Regulation (EU) 2024/1781) replaces Directive 2009/125/EC. It expands ecodesign requirements across physical goods placed on the EU market.",
    requirements: [
      {
        title: "Digital Product Passport",
        description: "Provides a framework for digital product information and product-specific data requirements.",
        mandatory: true,
        applicability: "Depends on applicable product-specific measures.",
        status: "ACTIVE",
      },
      {
        title: "Product Sustainability Requirements",
        description: "Product-specific measures may address durability, repairability, recyclability, resource efficiency and other sustainability characteristics.",
        mandatory: true,
        applicability: "Products covered by relevant delegated acts.",
        status: "ACTIVE",
      },
    ],
    applicability: {
      industries: ["TEXTILE", "APPAREL", "FOOTWEAR"],
      companyTypes: ["MANUFACTURER", "IMPORTER", "DISTRIBUTOR"],
      regions: ["EU"],
    },
    source: {
      name: "EUR-Lex",
      url: "https://eur-lex.europa.eu/eli/reg/2024/1781/oj",
      documentTitle: "Regulation (EU) 2024/1781",
      legalIdentifier: "EU 2024/1781",
    },
    affectedAreas: ["PRODUCT_DESIGN", "DIGITAL_PRODUCT_PASSPORT", "RECYCLABILITY", "MATERIALS"],
    industries: ["TEXTILE", "GARMENTS", "APPAREL", "FOOTWEAR"],
  },
  {
    regulationCode: "EU-2025-PPWR",
    title: "Packaging and Packaging Waste Regulation",
    shortTitle: "PPWR",
    status: "In Force",
    regulationType: "REGULATION",
    regulatoryStatus: "ACTIVE",
    publicationStatus: "PUBLISHED",
    jurisdiction: "EU",
    category: "Packaging & Waste",
    scope: "Packaging and packaging waste placed on or generated in the EU market.",
    summary: "Establishes requirements to reduce packaging waste and improve packaging recyclability, reuse and recycled content.",
    description: "The Packaging and Packaging Waste Regulation (Regulation (EU) 2025/40) sets mandatory recyclability, PCR recycled content, and packaging minimisation rules.",
    requirements: [
      {
        title: "Packaging Recyclability",
        description: "Packaging must meet applicable recyclability requirements.",
        mandatory: true,
        applicability: "Packaging placed on the EU market.",
        status: "ACTIVE",
      },
    ],
    applicability: {
      industries: ["TEXTILE", "APPAREL", "RETAIL", "MANUFACTURING"],
      companyTypes: ["MANUFACTURER", "IMPORTER", "DISTRIBUTOR"],
      regions: ["EU"],
    },
    source: {
      name: "EUR-Lex",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32025R0040",
      documentTitle: "Regulation (EU) 2025/40",
      legalIdentifier: "EU 2025/40",
    },
    affectedAreas: ["PACKAGING", "RECYCLABILITY", "WASTE_MANAGEMENT"],
    industries: ["TEXTILE", "GARMENTS", "APPAREL", "GENERAL"],
  },
  {
    regulationCode: "US-16CFR-303",
    title: "Rules and Regulations Under the Textile Fiber Products Identification Act",
    shortTitle: "Textile Fiber Rule",
    status: "In Force",
    regulationType: "ACT",
    regulatoryStatus: "ACTIVE",
    publicationStatus: "PUBLISHED",
    jurisdiction: "USA",
    category: "Textile Labeling",
    scope: "Covered textile fiber products manufactured, imported, advertised or sold in the United States.",
    summary: "Requires covered textile products to provide specified fiber content and other identification information.",
    description: "Enforced by the FTC under 16 CFR Part 303 requiring conspicuous labeling of generic fiber names, percentages, country of origin, and manufacturer identification.",
    requirements: [
      {
        title: "Fiber Content Disclosure",
        description: "Covered products must disclose applicable fiber content information.",
        mandatory: true,
        applicability: "Covered textile products.",
        status: "ACTIVE",
      },
      {
        title: "Country of Origin",
        description: "Covered products must provide applicable country-of-origin information.",
        mandatory: true,
        applicability: "Covered textile products.",
        status: "ACTIVE",
      },
    ],
    applicability: {
      industries: ["TEXTILE", "APPAREL", "HOME_TEXTILES"],
      companyTypes: ["MANUFACTURER", "IMPORTER", "SELLER"],
      regions: ["USA"],
    },
    source: {
      name: "eCFR",
      url: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-303",
      documentTitle: "16 CFR Part 303",
      legalIdentifier: "16 CFR Part 303",
    },
    affectedAreas: ["MATERIALS", "TEXTILE_CERTIFICATION"],
    industries: ["TEXTILE", "GARMENTS", "APPAREL"],
  },
  {
    regulationCode: "EU-2022-CSRD",
    title: "Corporate Sustainability Reporting Directive",
    shortTitle: "CSRD",
    status: "In Force",
    regulationType: "DIRECTIVE",
    regulatoryStatus: "ACTIVE",
    publicationStatus: "PUBLISHED",
    jurisdiction: "EU",
    category: "Corporate ESG & Reporting",
    scope: "Large EU undertakings, listed SMEs, and non-EU parent companies generating over €150M in the EU.",
    summary: "Requires standardized corporate reporting on ESG risks, double materiality, scope 1-3 greenhouse gas emissions, and supply chain human rights.",
    description: "Directive (EU) 2022/2464 requires audited corporate sustainability reporting under European Sustainability Reporting Standards (ESRS).",
    requirements: [
      {
        title: "Double Materiality Reporting",
        description: "Impact and financial materiality disclosures under ESRS.",
        mandatory: true,
        applicability: "Large EU undertakings and listed SMEs.",
        status: "ACTIVE",
      },
    ],
    applicability: {
      industries: ["TEXTILE", "APPAREL", "RETAIL", "GENERAL"],
      companyTypes: ["LARGE_ENTERPRISE", "LISTED_SME", "NON_EU_PARENT"],
      regions: ["EU"],
    },
    source: {
      name: "EUR-Lex",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022L2464",
      documentTitle: "Directive (EU) 2022/2464",
      legalIdentifier: "EU 2022/2464",
    },
    affectedAreas: ["REPORTING", "CARBON_EMISSIONS", "SUPPLY_CHAIN"],
    industries: ["TEXTILE", "GARMENTS", "GENERAL"],
  },
  {
    regulationCode: "US-NY-FASHION-ACT",
    title: "New York Fashion Sustainability and Social Accountability Act",
    shortTitle: "NY Fashion Act",
    status: "Proposed",
    regulationType: "POLICY",
    regulatoryStatus: "PROPOSED",
    publicationStatus: "PUBLISHED",
    jurisdiction: "USA",
    category: "Corporate ESG & Supply Chain Due Diligence",
    scope: "Global apparel and footwear companies doing business in NY State with > $100M annual revenue.",
    summary: "Proposed legislation requiring major fashion retailers to map supply chains, set science-based carbon targets, and disclose impacts.",
    description: "NYS Senate Bill S4746A proposing supply chain mapping and mandatory environmental/social due diligence.",
    requirements: [
      {
        title: "Supply Chain Mapping",
        description: "Map at least 50% of supply chain volume across Tiers 1-4.",
        mandatory: true,
        applicability: "Fashion companies > $100M revenue operating in NY.",
        status: "PROPOSED",
      },
    ],
    applicability: {
      industries: ["TEXTILE", "APPAREL", "FOOTWEAR"],
      companyTypes: ["GLOBAL_BRAND"],
      regions: ["USA"],
    },
    source: {
      name: "NYS Senate",
      url: "https://www.nysenate.gov/legislation/bills/2023/S4746",
      documentTitle: "Senate Bill S4746A",
      legalIdentifier: "NYS S4746A",
    },
    affectedAreas: ["SUPPLY_CHAIN", "CARBON_EMISSIONS", "TRACEABILITY"],
    industries: ["TEXTILE", "GARMENTS", "APPAREL", "FOOTWEAR"],
  },
];

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  console.log("Seeding Dateless Master Regulation Dataset...");

  await Regulation.deleteMany({});
  console.log("Cleared existing regulations.");

  for (const regData of masterRegulations) {
    const result = await Regulation.create(regData);
    console.log(`✅ Seeded: ${result.regulationCode} (${result.status})`);
  }

  console.log("🎉 All 5 Master Regulations re-seeded without dates successfully!");
  process.exit(0);
}

run().catch((err) => {
  console.error("Error seeding master regulations:", err);
  process.exit(1);
});
