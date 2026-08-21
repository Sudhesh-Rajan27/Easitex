import mongoose from "mongoose";
import Regulation from "../modules/regulation/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

const ppwrDoc = {
  regulationCode: "EU-2025-PPWR",
  title: "Regulation (EU) 2025/40 — Packaging and Packaging Waste Regulation",
  shortTitle: "PPWR",
  jurisdiction: "EU",
  region: "European Union",
  regulationType: "REGULATION",
  regulatoryStatus: "ACTIVE",
  publicationStatus: "PUBLISHED",
  effectiveDate: new Date("2025-02-11"),
  complianceDate: new Date("2030-01-01"),

  summary: "The PPWR sets mandatory requirements for packaging design, recyclability, recycled content, waste minimisation, reuse, labelling, and producer responsibility for all sectors placing packaging on the EU market.",
  
  description: "The Packaging and Packaging Waste Regulation (PPWR), adopted January 2025, replaces Directive 94/62/EC. It applies to all packaging placed on the EU market regardless of material or sector. For textile companies, this affects garment bags, polybags, hangtag attachments, shipping materials, and retail packaging. The PPWR introduces mandatory recyclability requirements by 2030, minimum recycled content for plastic packaging, restrictions on certain formats, harmonised labelling, extended producer responsibility obligations, and packaging minimisation duties. Companies must register with national EPR schemes and report packaging data annually.",

  source: {
    name: "EUR-Lex Official Journal of the European Union",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32025R0040",
    documentTitle: "Regulation (EU) 2025/40 of the European Parliament and of the Council",
    publicationDate: new Date("2025-01-20")
  },

  applicability: {
    industries: ["TEXTILE", "APPAREL", "GARMENTS", "FOOTWEAR", "GENERAL"],
    companyTypes: ["MANUFACTURER", "IMPORTER", "BRAND", "RETAILER", "ONLINE_MARKETPLACE"],
    regions: ["EU", "EEA"],
    productCategories: ["Clothing", "Footwear", "Textile Accessories", "Shipping Polybags", "Retail Packaging"],
    conditions: [
      "Applies to all packaging placed on the EU market",
      "Covers primary (product), secondary (retail), and tertiary (transport) packaging",
      "EPR obligations apply to entity first placing packaged products on a member state market"
    ]
  },

  affectedAreas: ["PACKAGING", "RECYCLABILITY", "WASTE_MANAGEMENT", "EPR", "REPORTING"],
  industries: ["TEXTILE", "APPAREL", "GARMENTS", "FOOTWEAR"],
  tags: ["PPWR", "Packaging", "Recyclability", "Plastic Polybags", "EPR", "EU Law"],

  requirements: [
    {
      title: "Packaging Recyclability — Design for Recycling",
      description: "All packaging placed on the EU market must be recyclable by 2030. Packaging must be designed so it can be collected, sorted, and recycled at scale.",
      category: "RECYCLABILITY",
      applicability: "All companies placing packaged products on the EU market, including textile brands.",
      mandatory: true,
      effectiveDate: new Date("2030-01-01")
    },
    {
      title: "Minimum Recycled Content — Plastic Packaging",
      description: "Plastic packaging must contain minimum percentages of recycled content by weight. 2030 targets: 10–35% by packaging type. 2040 targets: 25–65%.",
      category: "MATERIALS",
      applicability: "All companies using plastic packaging including polybags, wrapping, and hangers.",
      mandatory: true,
      effectiveDate: new Date("2030-01-01")
    },
    {
      title: "Packaging Minimisation",
      description: "Packaging must be reduced to the minimum necessary for product safety. Excessive packaging above void-space thresholds is prohibited.",
      category: "WASTE_MANAGEMENT",
      applicability: "All companies placing packaged products on the EU market.",
      mandatory: true,
      effectiveDate: new Date("2030-01-01")
    },
    {
      title: "Packaging Labelling",
      description: "All packaging must carry standardised EU labels indicating material composition for sorting, recycling instructions, and deposit-return markings where applicable.",
      category: "PACKAGING",
      applicability: "All companies placing packaged products on the EU market.",
      mandatory: true,
      effectiveDate: new Date("2028-01-01")
    },
    {
      title: "Extended Producer Responsibility (EPR) Registration",
      description: "Producers placing packaging on EU member state markets must register with the national EPR scheme and contribute financially to packaging waste collection and recycling.",
      category: "WASTE_MANAGEMENT",
      applicability: "All companies who first place packaged products on a member state market.",
      mandatory: true,
      effectiveDate: new Date("2026-01-01")
    },
    {
      title: "Reuse Targets",
      description: "Specific packaging categories must meet reuse/refill targets. Transport packaging: 40% reuse by 2030, 70% by 2040.",
      category: "WASTE_MANAGEMENT",
      applicability: "Companies with qualifying transport packaging volumes.",
      mandatory: true,
      effectiveDate: new Date("2030-01-01")
    },
    {
      title: "Prohibited Packaging Formats",
      description: "Prohibited from 2030: miniature hotel packaging, plastic packaging for unprocessed fresh fruit/veg under 1.5kg, non-separable composite packaging, excessively thin carrier bags.",
      category: "PACKAGING",
      applicability: "All companies using these specific packaging formats.",
      mandatory: true,
      effectiveDate: new Date("2030-01-01")
    },
    {
      title: "Annual Packaging Data Reporting",
      description: "Companies registered with EPR schemes must report annual packaging data by weight and material type, plus recycled content percentages.",
      category: "REPORTING",
      applicability: "All EPR-registered companies.",
      mandatory: true,
      effectiveDate: new Date("2026-01-01")
    }
  ]
};

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  await Regulation.updateOne(
    { regulationCode: ppwrDoc.regulationCode },
    ppwrDoc,
    { upsert: true }
  );

  console.log("✅ Successfully seeded Regulation (EU) 2025/40 (PPWR) with 8 Key Requirements into MongoDB!");
  process.exit(0);
}

run().catch((err) => {
  console.error("Error seeding PPWR:", err);
  process.exit(1);
});
