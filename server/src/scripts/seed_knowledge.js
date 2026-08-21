import mongoose from "mongoose";
import KnowledgeArticle from "../modules/knowledge/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  const articles = [
    {
      title: "EU Ecodesign for Sustainable Products Regulation (ESPR)",
      slug: "eu-ecodesign-for-sustainable-products-regulation-espr",
      category: "REGULATIONS",
      region: "EU",
      industry: "TEXTILE",
      summary: "Comprehensive guide to the EU ESPR framework mandating ecodesign, durability, recyclability, and Digital Product Passports for textile products.",
      content: `# EU Ecodesign for Sustainable Products Regulation (ESPR)\n\nThe Ecodesign for Sustainable Products Regulation (ESPR) is the cornerstone of the European Union's Circular Economy Action Plan. It replaces the previous 2009 Ecodesign Directive, expanding the scope beyond energy-related products to include almost all physical goods placed on the EU market, with textiles and footwear designated as priority sectors.\n\n## Key Requirements for Textile Manufacturers\n\n1. **Durability and Reusability**: Products must be designed for longevity, resisting wear and tear over extended wash cycles.\n2. **Recyclability**: Mandates minimum percentages of post-consumer recycled fibers (e.g., recycled polyester, organic cotton blends) and prohibits un-recyclable fiber combinations.\n3. **Substances of Concern**: Restricts hazardous chemicals and dyes, aligning with EU REACH standards.\n4. **Unsold Goods Destruction Ban**: Prohibits large apparel enterprises from destroying unsold or returned garments.\n5. **Digital Product Passport (DPP)**: Every garment placed on the EU market must be linked to a machine-readable DPP via QR code or RFID.`,
      tags: ["ESPR", "EU Regulations", "Ecodesign", "Textile Sustainability"],
      status: "PUBLISHED",
      isPinned: true,
      readingTime: 4
    },
    {
      title: "Digital Product Passport (DPP) Mandate & Technical Standard",
      slug: "digital-product-passport-dpp-mandate-technical-standard",
      category: "DIGITAL_PRODUCT_PASSPORT",
      region: "EU",
      industry: "APPAREL",
      summary: "Technical guide for apparel manufacturers on DPP data schema, QR code generation, supply chain traceability, and ESPR compliance.",
      content: `# Digital Product Passport (DPP) Standard\n\nThe Digital Product Passport (DPP) is a standardized digital identity record attached to products sold in the European Union. It provides consumers, recyclers, and regulatory authorities with verified sustainability metrics across the product's full lifecycle.\n\n## Mandatory DPP Data Fields\n\n- **General Identification**: Unique Product Identifier (GTIN/UUID), Brand Name, Country of Manufacture.\n- **Material Composition**: Percentage break-down of natural, synthetic, and recycled fibers.\n- **Environmental Footprint**: Product Carbon Footprint (kg CO2e), Water Usage (litres), Energy Consumption (kWh).\n- **Supply Chain Traceability**: Tier 1-4 supplier locations, spinning mills, dye houses, and garment assembly plants.\n- **Certifications**: Verified digital credentials for GOTS, OEKO-TEX Standard 100, and Global Recycled Standard (GRS).\n- **End-of-Life Instructions**: Garment repair manuals, disassembly instructions, and recycling drop-off directions.`,
      tags: ["DPP", "Digital Product Passport", "Traceability", "ESPR"],
      status: "PUBLISHED",
      isPinned: true,
      readingTime: 3
    },
    {
      title: "ISO 14040 / ISO 14044 Life Cycle Assessment (LCA) for Textiles",
      slug: "iso-14040-iso-14044-life-cycle-assessment-lca-for-textiles",
      category: "LCA",
      region: "GLOBAL",
      industry: "TEXTILE",
      summary: "Methodology guide on performing simplified ISO 14040/14044 Life Cycle Assessments to measure carbon, water, and energy footprints in garment production.",
      content: `# ISO 14040 / ISO 14044 Life Cycle Assessment (LCA)\n\nLife Cycle Assessment (LCA) is the standardized scientific methodology defined by ISO 14040 and ISO 14044 to quantify environmental impacts throughout a product's life cycle.\n\n## Four Stages of LCA\n\n1. **Goal and Scope Definition**: Defining the functional unit (e.g., 1 kg finished woven fabric or 1 recycled jacket) and system boundary (Cradle-to-Gate or Cradle-to-Grave).\n2. **Inventory Analysis (LCI)**: Quantifying inputs (raw materials, water, grid electricity, transport fuel) and outputs (emissions, waste, wastewater).\n3. **Impact Assessment (LCIA)**: Calculating environmental impact indicators:\n   - **Global Warming Potential (GWP)**: Measured in kg CO2 equivalent.\n   - **Water Consumption**: Measured in litres or m3.\n   - **Primary Energy Demand**: Measured in kWh or MJ.\n4. **Interpretation**: Identifying hotspots (e.g., wet processing, thermal energy during dyeing) and formulating carbon reduction strategies.`,
      tags: ["LCA", "ISO 14040", "Carbon Footprint", "Environmental Impact"],
      status: "PUBLISHED",
      isPinned: false,
      readingTime: 5
    },
    {
      title: "Corporate Sustainability Reporting Directive (CSRD) Overview",
      slug: "corporate-sustainability-reporting-directive-csrd-overview",
      category: "SUSTAINABILITY",
      region: "EU",
      industry: "GENERAL",
      summary: "Guide to CSRD ESG disclosure requirements, double materiality assessments, and European Sustainability Reporting Standards (ESRS).",
      content: `# Corporate Sustainability Reporting Directive (CSRD)\n\nThe Corporate Sustainability Reporting Directive (CSRD) dramatically expands environmental, social, and governance (ESG) disclosure rules for companies operating in or exporting to the European Union.\n\n## Key Principles of CSRD\n\n- **Double Materiality**: Companies must report both *Impact Materiality* (how their operations affect people and planet) and *Financial Materiality* (how climate change and social issues impact their financials).\n- **ESRS Standards**: Mandatory reporting aligned with 12 European Sustainability Reporting Standards (ESRS E1 Climate Change, ESRS E2 Pollution, ESRS E5 Circular Economy).\n- **Audited Disclosures**: ESG reports must be independently audited by a third-party assurance provider.`,
      tags: ["CSRD", "ESG Reporting", "ESRS", "EU Sustainability"],
      status: "PUBLISHED",
      isPinned: false,
      readingTime: 4
    },
    {
      title: "Guide to Textile Certifications: GOTS, OEKO-TEX, and GRS",
      slug: "guide-to-textile-certifications-gots-oeko-tex-and-grs",
      category: "CERTIFICATIONS",
      region: "GLOBAL",
      industry: "TEXTILE",
      summary: "Comparative guide covering leading international textile certifications, compliance requirements, and audit processes.",
      content: `# Textile Certifications Overview\n\nSustainability certifications provide independent verification of eco-friendly manufacturing, chemical safety, and fair labor practices.\n\n## Major Standards\n\n1. **Global Organic Textile Standard (GOTS)**: Requires at least 70% certified organic fibers, strict chemical processing restrictions, and social compliance throughout the processing chain.\n2. **OEKO-TEX Standard 100**: Tests every component of a finished textile (threads, buttons, zips) for harmful substances and prohibited AZO dyes.\n3. **Global Recycled Standard (GRS)**: Verifies recycled content (>20% for label, >50% for logo), chain of custody, chemical restrictions, and environmental processing criteria.`,
      tags: ["GOTS", "OEKO-TEX", "GRS", "Certifications"],
      status: "PUBLISHED",
      isPinned: false,
      readingTime: 4
    }
  ];

  for (const a of articles) {
    await KnowledgeArticle.updateOne({ slug: a.slug }, a, { upsert: true });
    console.log(`✅ Seeded Article: ${a.title}`);
  }

  console.log("\nKnowledge Hub seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
