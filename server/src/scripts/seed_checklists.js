import mongoose from "mongoose";
import KnowledgeArticle from "../modules/knowledge/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

const checklists = [
  {
    title: "Compliance Assessment Readiness Checklist",
    category: "BEST_PRACTICES",
    contentType: "CHECKLIST",
    difficulty: "BEGINNER",
    summary: "Quick-reference checklist covering essential company, energy, water, and certification data required before starting the EasiTex Compliance Assessment.",
    content: `# Compliance Assessment Readiness Checklist

- [ ] Obtain registered corporate details (Company Name, HQ Address, Employee Count).
- [ ] List all primary product lines and target export destinations (EU, USA, UK).
- [ ] Collect 12 months of electricity utility bills (annual kWh consumption).
- [ ] Collect 12 months of water consumption invoices (annual litres).
- [ ] Determine percentage of renewable energy (Solar PV, Biomass, Green PPAs).
- [ ] Document waste management and recycling protocols.
- [ ] Gather active third-party certification documents (GOTS, OEKO-TEX, ISO).
- [ ] Verify existence of written ESG Policy and Carbon Footprint report.`,
    tags: ["Checklist", "Compliance Assessment", "Readiness", "EasiTex"],
    readingTime: 3,
    published: true
  },
  {
    title: "EU ESPR Readiness Checklist for Textile Products",
    category: "REGULATIONS",
    contentType: "CHECKLIST",
    difficulty: "ADVANCED",
    summary: "Step-by-step compliance checklist to prepare garment lines for mandatory EU Ecodesign rules.",
    content: `# EU ESPR Readiness Checklist for Textile Products

- [ ] Audit garment fiber compositions (target 100% mono-materials or >50% recycled content).
- [ ] Ensure non-recyclable elastane blends remain below 5%.
- [ ] Verify all chemical dyes comply with EU REACH restrictions.
- [ ] Eliminate un-recyclable trims, non-detachable metal zippers, or toxic coatings.
- [ ] Set up Digital Product Passport (DPP) GTIN/UUID data payloads.
- [ ] Print ISO-compliant QR codes on garment care labels.
- [ ] Establish formal policy prohibiting destruction of unsold garments.`,
    tags: ["Checklist", "ESPR", "Ecodesign", "DPP", "EU Rules"],
    readingTime: 4,
    published: true
  },
  {
    title: "CSRD Reporting Preparation Checklist",
    category: "REGULATIONS",
    contentType: "CHECKLIST",
    difficulty: "ADVANCED",
    summary: "Preparation steps for double materiality assessments and ESRS E1-E5 disclosure reporting.",
    content: `# CSRD Reporting Preparation Checklist

- [ ] Conduct Double Materiality Assessment (Financial & Impact Materiality).
- [ ] Measure Scope 1 direct emissions from factory boilers and vehicles.
- [ ] Calculate Scope 2 indirect emissions from grid electricity invoices.
- [ ] Collect primary Tier 1-4 supplier data for Scope 3 emissions accounting.
- [ ] Establish metrics for ESRS E5 Circular Economy resource usage.
- [ ] Engage independent third-party auditor for ESG assurance.`,
    tags: ["Checklist", "CSRD", "ESRS", "Double Materiality", "ESG"],
    readingTime: 4,
    published: true
  },
  {
    title: "Digital Product Passport (DPP) Data Collection Checklist",
    category: "DIGITAL_PRODUCT_PASSPORT",
    contentType: "CHECKLIST",
    difficulty: "INTERMEDIATE",
    summary: "Required data attributes checklist for generating ESPR-compliant Digital Product Passports.",
    content: `# Digital Product Passport (DPP) Data Collection Checklist

- [ ] Assign unique Global Trade Item Number (GTIN) or UUID to product SKU.
- [ ] Record exact fiber breakdown (e.g. 95% Organic Cotton, 5% Recycled Polyester).
- [ ] Calculate Product Carbon Footprint (kg CO2e per garment).
- [ ] Record water consumption (litres per garment).
- [ ] Log Tier 1 garment factory name, address, and country.
- [ ] Log Tier 2 dye house and wet processing facility details.
- [ ] Attach digital GOTS / GRS Transaction Certificate links.
- [ ] Provide end-of-life garment repair and recycling instructions.`,
    tags: ["Checklist", "DPP", "Data Attributes", "QR Code"],
    readingTime: 3,
    published: true
  },
  {
    title: "LCA Data Collection Checklist (ISO 14040/14044)",
    category: "LCA",
    contentType: "CHECKLIST",
    difficulty: "INTERMEDIATE",
    summary: "Operational inventory checklist for gathering raw material, energy, water, and transport inputs for LCA calculations.",
    content: `# LCA Data Collection Checklist (ISO 14040/14044)

- [ ] Define Functional Unit (e.g. 1 unit finished jacket, 0.75 kg weight).
- [ ] Record raw material composition and precise weight in kilograms.
- [ ] Record electricity consumed during spinning, weaving, and sewing (kWh).
- [ ] Record water consumed during wet processing and dyeing (litres).
- [ ] Log primary freight transport mode (Road Truck, Sea Freight, Air Freight).
- [ ] Measure transport distance from factory to distribution hub (km).
- [ ] Record packaging material type (Cardboard, Polybag) and weight (kg).`,
    tags: ["Checklist", "LCA", "Inventory Data", "ISO 14040"],
    readingTime: 4,
    published: true
  },
  {
    title: "Sustainability Audit Preparation Checklist",
    category: "CERTIFICATIONS",
    contentType: "CHECKLIST",
    difficulty: "INTERMEDIATE",
    summary: "Pre-audit verification checklist for environmental, chemical, and workplace social audits.",
    content: `# Sustainability Audit Preparation Checklist

- [ ] Verify all chemical safety data sheets (MSDS) are updated and posted on site.
- [ ] Confirm chemical storage facility has secondary containment spill bunds.
- [ ] Audit workplace fire safety equipment, emergency exits, and first aid kits.
- [ ] Review working hour logs, overtime records, and minimum wage payroll receipts.
- [ ] Inspect effluent treatment plant (ETP) operating logs and water test reports.`,
    tags: ["Checklist", "Audit Prep", "Facility Audit", "Social Compliance"],
    readingTime: 4,
    published: true
  },
  {
    title: "Certification Readiness Checklist (GOTS & OEKO-TEX)",
    category: "CERTIFICATIONS",
    contentType: "CHECKLIST",
    difficulty: "BEGINNER",
    summary: "Documentary and physical plant requirements for GOTS and OEKO-TEX audits.",
    content: `# Certification Readiness Checklist (GOTS & OEKO-TEX)

- [ ] Verify certified organic raw cotton invoices and Transaction Certificates (TCs).
- [ ] Ensure dedicated, segregated storage for organic fibers to prevent cross-contamination.
- [ ] Audit dye house chemicals against GOTS/OEKO-TEX banned substance lists.
- [ ] Verify absence of heavy metal dyes, toxic softeners, and PFC waterproofing.
- [ ] Conduct staff training on organic chain of custody documentation.`,
    tags: ["Checklist", "GOTS", "OEKO-TEX", "Certifications"],
    readingTime: 3,
    published: true
  },
  {
    title: "Sustainable Manufacturing Operations Checklist",
    category: "MANUFACTURING",
    contentType: "CHECKLIST",
    difficulty: "INTERMEDIATE",
    summary: "Daily and monthly operational checklist for lean green textile manufacturing facilities.",
    content: `# Sustainable Manufacturing Operations Checklist

- [ ] Conduct weekly steam line leak audits and repair insulation jackets.
- [ ] Inspect compressed air lines for leaks to minimize compressor energy waste.
- [ ] Verify automated dye bath heat recovery exchangers are operating cleanly.
- [ ] Monitor waste fabric scrap segregation (cotton, synthetic, blended).
- [ ] Inspect rooftop solar PV inverter efficiency logs.`,
    tags: ["Checklist", "Sustainable Manufacturing", "Lean Green", "Energy Audit"],
    readingTime: 4,
    published: true
  }
];

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  let seeded = 0;
  for (const cl of checklists) {
    const slug = cl.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
    await KnowledgeArticle.updateOne(
      { slug },
      { ...cl, slug, author: new mongoose.Types.ObjectId("65f1a2b3c4d5e6f7a8b9c0d1"), publishedAt: new Date() },
      { upsert: true }
    );
    seeded++;
    console.log(`✅ [CHECKLIST ${seeded}/8] Seeded: ${cl.title}`);
  }

  console.log(`\n🎉 Successfully seeded ${seeded} Practical Checklists!`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
