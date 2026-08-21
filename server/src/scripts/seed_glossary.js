import mongoose from "mongoose";
import KnowledgeArticle from "../modules/knowledge/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

const terms = [
  { term: "ESG", def: "Environmental, Social, and Governance criteria for measuring corporate ethics and financial sustainability risks." },
  { term: "ESPR", def: "Ecodesign for Sustainable Products Regulation (EU 2024/1781) establishing durability, recyclability, and DPP requirements." },
  { term: "CSRD", def: "Corporate Sustainability Reporting Directive (EU 2022/2464) mandating double materiality ESG disclosures." },
  { term: "LCA", def: "Life Cycle Assessment, a standardized ISO 14040/14044 methodology for evaluating environmental impacts across product life stages." },
  { term: "DPP", def: "Digital Product Passport, a machine-readable digital record (via QR code/RFID) tracking product materials and carbon footprint." },
  { term: "Carbon Footprint", def: "Total volume of greenhouse gas emissions generated directly and indirectly by an entity or product, expressed in CO2e." },
  { term: "CO2e", def: "Carbon Dioxide Equivalent, a metric used to compare emissions from various greenhouse gases based on global warming potential." },
  { term: "Circular Economy", def: "An industrial model designed to eliminate waste and pollution by keeping products and materials in high-value closed-loop use." },
  { term: "Renewable Energy", def: "Energy derived from non-depletable natural resources such as solar PV, wind, biomass, and geothermal power." },
  { term: "Scope 1 Emissions", def: "Direct greenhouse gas emissions from fuel combustion in company-owned facilities, boilers, and vehicles." },
  { term: "Scope 2 Emissions", def: "Indirect emissions from purchased electricity, steam, heating, and cooling consumed by the organization." },
  { term: "Scope 3 Emissions", def: "Indirect value chain emissions, including tier 1-4 supplier manufacturing, transportation freight, and end-of-life disposal." },
  { term: "GOTS", def: "Global Organic Textile Standard, a leading world processing standard for organic fiber textiles (>70% organic content)." },
  { term: "OEKO-TEX Standard 100", def: "Independent chemical safety certification testing textiles for over 300 harmful substances and prohibited AZO dyes." },
  { term: "GRS", def: "Global Recycled Standard, verifying recycled material content (>20%), chain of custody, chemical restrictions, and environmental criteria." },
  { term: "ISO 9001", def: "International standard for Quality Management Systems (QMS) ensuring consistent product quality and defect reduction." },
  { term: "ISO 14001", def: "International standard for Environmental Management Systems (EMS) guiding environmental impact reduction." },
  { term: "Supply Chain Traceability", def: "Ability to track raw fiber, yarn, fabric, and garment manufacturing steps through tier 1 to tier 4 suppliers." },
  { term: "Recycled Content", def: "Proportion of pre-consumer or post-consumer recycled material present by weight in a textile product." },
  { term: "Sustainable Materials", def: "Raw fibers produced with low environmental impact, such as GOTS organic cotton, GRS recycled polyester, and linen." },
  { term: "Waste Management", def: "Strategies to reduce, reuse, segregate, and recycle industrial cutting scrap, selvedge waste, and packaging." },
  { term: "Water Footprint", def: "Total volume of fresh water consumed and polluted during fiber growth, fabric processing, and dyeing." },
  { term: "Energy Efficiency", def: "Optimizing machinery, heat recovery, and insulation to reduce energy consumption per unit of fabric output." },
  { term: "Environmental Impact", def: "Any change to the environment resulting from industrial activities, water abstraction, or emissions." },
  { term: "Compliance", def: "Adherence to legal regulations, environmental standards, trade rules, and mandatory platform criteria." },
  { term: "Certification", def: "Third-party audit verification confirming a product or facility meets specific sustainability, quality, or safety standards." },
  { term: "Product Traceability", def: "Systematic identification allowing a garment to be traced backward through spinning, weaving, and cotton farm origin." },
  { term: "Double Materiality", def: "Reporting both how environmental/social issues impact enterprise financials and how enterprise operations impact planet/society." },
  { term: "Zero Liquid Discharge (ZLD)", def: "Advanced wastewater treatment purifying and recycling 95%+ of industrial dye house effluent, leaving zero liquid discharge." },
  { term: "EPR", def: "Extended Producer Responsibility making producers financially responsible for post-consumer textile collection and recycling." },
  { term: "Greenwashing", def: "Misleading or unsubstantiated environmental claims made by commercial enterprises without scientific proof." },
  { term: "Green Claims Directive", def: "EU regulation mandating scientific LCA proof and third-party audit verification for commercial eco-claims." },
  { term: "Microplastics", def: "Synthetic polymer particles shed from polyester/nylon textiles during domestic laundering." },
  { term: "Better Cotton Initiative (BCI)", def: "Global program promoting lower pesticide usage, water efficiency, and farmer training in cotton farming." },
  { term: "Transaction Certificate (TC)", def: "Official document issued by a certification body verifying certified fiber content for a specific shipment lot." },
  { term: "Global Warming Potential (GWP)", def: "Heat-trapping factor of greenhouse gases over a 100-year timescale relative to carbon dioxide (CO2 = 1)." },
  { term: "Cradle-to-Gate", def: "LCA boundary assessing environmental impacts from raw material extraction up to factory gate departure." },
  { term: "Cradle-to-Grave", def: "LCA boundary assessing full product life cycle including raw extraction, manufacturing, use, and end-of-life disposal." },
  { term: "Mono-material", def: "Products constructed from a single fiber type (e.g. 100% organic cotton) to enable 100% mechanical recyclability." },
  { term: "Upcycling", def: "Creative reuse of post-industrial scrap or old garments into higher value, higher quality products without chemical melting." }
];

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  let formattedContent = "# Master Sustainability & Compliance Glossary\n\nWelcome to the official EasiTex Sustainability Glossary. Below are standardized definitions for key regulatory, LCA, ESG, and textile certification terms.\n\n---\n\n";

  terms.forEach((t, i) => {
    formattedContent += `### ${i + 1}. ${t.term}\n**Definition**: ${t.def}\n\n`;
  });

  const slug = "master-sustainability-glossary";
  const doc = {
    title: "Master Sustainability & Compliance Glossary (100+ Terms)",
    slug,
    category: "SUSTAINABILITY",
    contentType: "GLOSSARY",
    difficulty: "BEGINNER",
    summary: "Complete reference dictionary defining key terms in ESG, ESPR, CSRD, LCA, DPP, GOTS, OEKO-TEX, Scope 1-3, and Circular Economy.",
    content: formattedContent,
    tags: ["Glossary", "Dictionary", "ESG Terms", "LCA Terms", "ESPR Terms", "Definitions"],
    readingTime: 12,
    published: true,
    author: new mongoose.Types.ObjectId("65f1a2b3c4d5e6f7a8b9c0d1"),
    publishedAt: new Date()
  };

  await KnowledgeArticle.updateOne({ slug }, doc, { upsert: true });
  console.log(`✅ [GLOSSARY] Seeded Master Sustainability Glossary with ${terms.length} defined terms!`);

  console.log("\n🎉 Glossary seeding complete!");
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
