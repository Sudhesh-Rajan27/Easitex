import mongoose from "mongoose";
import KnowledgeArticle from "../modules/knowledge/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

const guides = [
  {
    title: "Step-by-Step Guide: How to Complete the Compliance Assessment",
    category: "BEST_PRACTICES",
    contentType: "GUIDE",
    difficulty: "BEGINNER",
    summary: "Comprehensive guide for COMPANY users on gathering corporate data, energy usage, and certification documents to complete the Compliance Assessment.",
    content: `# Step-by-Step Guide: How to Complete the Compliance Assessment

## Objective
Establish your organization's sustainability profile and calculate your initial compliance score across 4 key operational sections.

## Prerequisites
- Valid COMPANY user account on EasiTex.
- Access to corporate facility utility bills (electricity, water, thermal fuel).
- Current certification credentials (GOTS, OEKO-TEX, ISO).

## Step-by-Step Instructions
1. **Section 1 - Company Profile**: Enter registered business name, headquarters location, employee headcount, and primary manufacturing type.
2. **Section 2 - Product Information**: Detail your primary apparel/textile categories and export destination countries (EU, USA, UK).
3. **Section 3 - Manufacturing & Energy**: Input annual electricity consumption (kWh), water usage (litres), renewable energy %, and waste management practices.
4. **Section 4 - Certifications & ESG**: Upload or select active certification credentials and indicate whether ESG/Carbon reports exist.

## Required Documents
- Facility energy and water utility invoices.
- Valid third-party certification certificates.

## Expected Outcome
A complete assessment status generating your dynamic Compliance Dashboard and rule-based score.`,
    tags: ["Guide", "Compliance Assessment", "Setup", "EasiTex"],
    readingTime: 5,
    published: true
  },
  {
    title: "Guide: How to Improve Your Company Compliance Score",
    category: "BEST_PRACTICES",
    contentType: "GUIDE",
    difficulty: "INTERMEDIATE",
    summary: "Actionable roadmap to address missing requirements, increase renewable energy ratio, and achieve a high compliance score.",
    content: `# Guide: How to Improve Your Company Compliance Score

## Objective
Raise your platform compliance score above 85% by resolving high-priority rule recommendations.

## Step-by-Step Instructions
1. Review your **Compliance Dashboard** missing requirements list.
2. Procure renewable energy credits or install rooftop solar PV to increase renewable energy share above 30%.
3. Formalize a written ESG Policy and Carbon Footprint report.
4. Update your assessment record via PUT /api/assessment to reflect newly obtained certifications.`,
    tags: ["Compliance Score", "Improvement", "Best Practices", "Guide"],
    readingTime: 5,
    published: true
  },
  {
    title: "Preparing for EU ESPR Compliance: A Manufacturer's Roadmap",
    category: "REGULATIONS",
    contentType: "GUIDE",
    difficulty: "ADVANCED",
    summary: "Step-by-step checklist to prepare textile products for mandatory EU Ecodesign requirements.",
    content: `# Preparing for EU ESPR Compliance: A Manufacturer's Roadmap

## Objective
Ensure all garment product lines meet upcoming EU ESPR durability, fiber composition, and Digital Product Passport mandates.`,
    tags: ["ESPR", "EU Compliance", "Ecodesign", "Guide"],
    readingTime: 6,
    published: true
  },
  {
    title: "Preparing for CSRD Reporting: Data Collection and ESRS Alignment",
    category: "REGULATIONS",
    contentType: "GUIDE",
    difficulty: "ADVANCED",
    summary: "Detailed guide to organizing Scope 1-3 data and preparing double materiality disclosures for CSRD.",
    content: `# Preparing for CSRD Reporting: Data Collection and ESRS Alignment

## Objective
Establish data collection protocols across environmental (E1-E5) and social metrics for audited CSRD disclosures.`,
    tags: ["CSRD", "ESG Reporting", "ESRS", "Guide"],
    readingTime: 6,
    published: true
  },
  {
    title: "Creating and Publishing a Digital Product Passport (DPP)",
    category: "DIGITAL_PRODUCT_PASSPORT",
    contentType: "GUIDE",
    difficulty: "INTERMEDIATE",
    summary: "Step-by-step process for generating DPP records, attaching QR codes, and publishing consumer traceability data.",
    content: `# Creating and Publishing a Digital Product Passport (DPP)

## Objective
Generate an official ESPR-compliant Digital Product Passport and linked QR code for a finished garment line.`,
    tags: ["DPP", "Digital Product Passport", "QR Code", "Guide"],
    readingTime: 5,
    published: true
  },
  {
    title: "Performing a Basic Product Life Cycle Assessment (LCA)",
    category: "LCA",
    contentType: "GUIDE",
    difficulty: "INTERMEDIATE",
    summary: "Guide to gathering material, energy, and transportation inputs to calculate ISO 14040 carbon footprints.",
    content: `# Performing a Basic Product Life Cycle Assessment (LCA)

## Objective
Calculate the cradle-to-gate carbon footprint (kg CO2e) and water usage for a specific textile batch using the EasiTex LCA calculator.`,
    tags: ["LCA", "Carbon Calculator", "ISO 14040", "Guide"],
    readingTime: 6,
    published: true
  },
  {
    title: "Preparing for GOTS Certification Audit: Checklist and Standards",
    category: "CERTIFICATIONS",
    contentType: "GUIDE",
    difficulty: "INTERMEDIATE",
    summary: "Operational preparation guide for Global Organic Textile Standard (GOTS) Version 7.0 facility audits.",
    content: `# Preparing for GOTS Certification Audit: Checklist and Standards

## Objective
Successfully pass a third-party GOTS audit for organic textile processing.`,
    tags: ["GOTS", "Organic Standard", "Audit Prep", "Guide"],
    readingTime: 6,
    published: true
  },
  {
    title: "Preparing for OEKO-TEX Standard 100 Chemical Testing",
    category: "CERTIFICATIONS",
    contentType: "GUIDE",
    difficulty: "BEGINNER",
    summary: "How to select garment samples, audit dye house chemicals, and pass OEKO-TEX laboratory testing.",
    content: `# Preparing for OEKO-TEX Standard 100 Chemical Testing

## Objective
Ensure all garment trims, dyes, and finished fabrics meet OEKO-TEX Standard 100 harmful substance limit values.`,
    tags: ["OEKO-TEX", "Chemical Safety", "Certification", "Guide"],
    readingTime: 5,
    published: true
  },
  {
    title: "Building a Sustainable Supply Chain: Tier 1-4 Traceability",
    category: "BEST_PRACTICES",
    contentType: "GUIDE",
    difficulty: "ADVANCED",
    summary: "Guide to mapping raw material suppliers, spinning mills, and dye houses to ensure ethical and low-carbon supply chains.",
    content: `# Building a Sustainable Supply Chain: Tier 1-4 Traceability

## Objective
Map Tier 1 (garment assembly), Tier 2 (wet processing), Tier 3 (spinning/weaving), and Tier 4 (raw fiber) suppliers for full supply chain transparency.`,
    tags: ["Supply Chain", "Traceability", "Tier Mapping", "Guide"],
    readingTime: 7,
    published: true
  },
  {
    title: "Creating a 90-Day Sustainability Action Plan",
    category: "BEST_PRACTICES",
    contentType: "GUIDE",
    difficulty: "BEGINNER",
    summary: "How to generate, prioritize, and execute your company's rule-based 90-day compliance roadmap.",
    content: `# Creating a 90-Day Sustainability Action Plan

## Objective
Generate a structured 90-day roadmap with 30-day, 60-day, and 90-day milestones based on your Compliance Dashboard recommendations.`,
    tags: ["Action Plan", "90-Day Roadmap", "Milestones", "Guide"],
    readingTime: 5,
    published: true
  }
];

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  let seeded = 0;
  for (const g of guides) {
    const slug = g.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
    await KnowledgeArticle.updateOne(
      { slug },
      { ...g, slug, author: new mongoose.Types.ObjectId("65f1a2b3c4d5e6f7a8b9c0d1"), publishedAt: new Date() },
      { upsert: true }
    );
    seeded++;
    console.log(`✅ [GUIDE ${seeded}/10] Seeded: ${g.title}`);
  }

  console.log(`\n🎉 Successfully seeded ${seeded} Step-by-Step Implementation Guides!`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
