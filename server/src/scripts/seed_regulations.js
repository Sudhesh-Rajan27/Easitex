import mongoose from "mongoose";
import Regulation from "../modules/regulation/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  const regulations = [
    {
      title: "EU Ecodesign for Sustainable Products Regulation",
      regulationCode: "EU-2024-ESPR",
      region: "EU",
      country: "European Union",
      industry: "TEXTILE",
      summary: "Mandates durability, repairability, minimum recycled content, and Digital Product Passports for textiles sold in the EU.",
      description: "The ESPR establishes a framework for setting ecodesign requirements on specific product groups to significantly improve their circularity, energy performance, and environmental sustainability.",
      officialDocument: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1781",
      effectiveDate: new Date("2024-07-18"),
      status: "ACTIVE",
      applicableFor: ["MANUFACTURER", "EXPORTER", "BRAND"],
      tags: ["ESPR", "Ecodesign", "DPP", "Recyclability"],
      published: true,
      publishedAt: new Date()
    },
    {
      title: "Corporate Sustainability Reporting Directive",
      regulationCode: "EU-2022-CSRD",
      region: "EU",
      country: "European Union",
      industry: "GENERAL",
      summary: "Requires large and listed companies to disclose environmental, social, and governance (ESG) impacts under double materiality standards.",
      description: "CSRD modernizes ESG reporting, requiring companies to disclose climate risks, Scope 1-3 emissions, water usage, and supply chain human rights.",
      officialDocument: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022L2464",
      effectiveDate: new Date("2024-01-01"),
      status: "ACTIVE",
      applicableFor: ["ENTERPRISE", "MANUFACTURER"],
      tags: ["CSRD", "ESG", "Reporting", "Double Materiality"],
      published: true,
      publishedAt: new Date()
    },
    {
      title: "Fashion Sustainability and Social Accountability Act",
      regulationCode: "US-NY-FASHION-ACT",
      region: "USA",
      country: "United States",
      industry: "APPAREL",
      summary: "Mandates large apparel sellers in NY State to map supply chains and report Scope 1, 2, and 3 greenhouse gas emissions.",
      description: "Applies to apparel and footwear companies doing business in New York with annual global revenues exceeding $100M.",
      officialDocument: "https://www.nysenate.gov/legislation/bills/2023/S4746",
      effectiveDate: new Date("2025-01-01"),
      status: "UPCOMING",
      applicableFor: ["BRAND", "RETAILER", "EXPORTER"],
      tags: ["Fashion Act", "US Regulations", "Scope 3", "Supply Chain"],
      published: true,
      publishedAt: new Date()
    },
    {
      title: "FTC Textile Fiber Products Identification Act",
      regulationCode: "US-16-CFR-303",
      region: "USA",
      country: "United States",
      industry: "TEXTILE",
      summary: "Requires accurate generic fiber content labeling, country of origin, and manufacturer identification on textile garments.",
      description: "Mandates that all textile products sold in the United States bear accurate labels stating generic names and percentages by weight of constituent fibers.",
      officialDocument: "https://www.ftc.gov/legal-library/browse/rules/textile-fiber-products-identification-act-rules",
      effectiveDate: new Date("2020-01-01"),
      status: "ACTIVE",
      applicableFor: ["MANUFACTURER", "EXPORTER", "BRAND"],
      tags: ["FTC", "Fiber Labeling", "Country of Origin"],
      published: true,
      publishedAt: new Date()
    },
    {
      title: "UK Extended Producer Responsibility for Packaging and Textiles",
      regulationCode: "UK-2024-EPR",
      region: "UK",
      country: "United Kingdom",
      industry: "GARMENTS",
      summary: "Obligates garment manufacturers and retailers to pay for the collection, sorting, and recycling of post-consumer waste.",
      description: "The UK EPR framework shifts the financial cost of post-consumer waste management onto product producers.",
      officialDocument: "https://www.gov.uk/guidance/packaging-waste-prepare-for-extended-producer-responsibility",
      effectiveDate: new Date("2025-04-01"),
      status: "UPCOMING",
      applicableFor: ["MANUFACTURER", "BRAND", "EXPORTER"],
      tags: ["EPR", "Waste Management", "UK Regulations"],
      published: true,
      publishedAt: new Date()
    }
  ];

  for (const r of regulations) {
    await Regulation.updateOne({ regulationCode: r.regulationCode }, r, { upsert: true });
    console.log(`✅ Seeded Regulation: ${r.title} (${r.regulationCode})`);
  }

  console.log("\nRegulations database seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
