import mongoose from "mongoose";
import KnowledgeArticle from "../modules/knowledge/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

const faqs = [
  { q: "What is ESG?", category: "ESG", tags: ["ESG", "FAQ", "ESG Definition"], a: "ESG stands for Environmental, Social, and Governance. It is a framework used to assess an enterprise's sustainability operations, social practices, and ethical governance standards." },
  { q: "What is ESPR?", category: "REGULATIONS", tags: ["ESPR", "EU Law", "Ecodesign"], a: "ESPR is the EU Ecodesign for Sustainable Products Regulation (EU 2024/1781). It sets mandatory durability, recyclability, and Digital Product Passport rules for physical goods sold in the EU." },
  { q: "What is CSRD?", category: "REGULATIONS", tags: ["CSRD", "ESG Reporting", "EU Directive"], a: "CSRD is the Corporate Sustainability Reporting Directive. It mandates double materiality ESG disclosures for over 50,000 EU-operating companies." },
  { q: "What is LCA?", category: "LCA", tags: ["LCA", "ISO 14040", "Life Cycle Assessment"], a: "LCA (Life Cycle Assessment) is an ISO 14040/14044 standardized scientific methodology to measure environmental impacts of a product from raw extraction to end-of-life." },
  { q: "What is Carbon Footprint?", category: "SUSTAINABILITY", tags: ["Carbon Footprint", "GHG", "Emissions"], a: "A Carbon Footprint is the total volume of greenhouse gases (measured in CO2 equivalent) generated directly and indirectly by an organization, product, or manufacturing process." },
  { q: "What is Scope 1 emissions?", category: "ESG", tags: ["Scope 1", "Direct Emissions", "GHG"], a: "Scope 1 emissions are direct greenhouse gas emissions from sources owned or controlled by the company, such as on-site boilers, diesel generators, and fleet vehicles." },
  { q: "What is Scope 2 emissions?", category: "ESG", tags: ["Scope 2", "Purchased Electricity", "GHG"], a: "Scope 2 emissions are indirect emissions from the generation of purchased electricity, steam, heating, and cooling consumed by the reporting company." },
  { q: "What is Scope 3 emissions?", category: "ESG", tags: ["Scope 3", "Supply Chain", "Value Chain"], a: "Scope 3 emissions are all indirect value chain emissions, including raw material extraction, tier 1-4 supplier operations, transportation freight, and customer end-of-life disposal." },
  { q: "What is CO2e?", category: "SUSTAINABILITY", tags: ["CO2e", "Global Warming Potential"], a: "CO2e (Carbon Dioxide Equivalent) is the universal metric measure used to compare the emissions from various greenhouse gases (methane, nitrous oxide) based upon their global warming potential." },
  { q: "What is Digital Product Passport?", category: "DIGITAL_PRODUCT_PASSPORT", tags: ["DPP", "Traceability", "QR Code"], a: "A Digital Product Passport (DPP) is a digital product identity carrier (accessible via QR code or RFID) providing verified data on materials, carbon footprint, and supply chain origin." },
  { q: "Why is GOTS certification important?", category: "CERTIFICATIONS", tags: ["GOTS", "Organic Cotton", "Certification"], a: "GOTS (Global Organic Textile Standard) provides independent verification that textiles contain at least 70-95% organic fibers processed without hazardous chemicals and under fair labor conditions." },
  { q: "What is OEKO-TEX Standard 100?", category: "CERTIFICATIONS", tags: ["OEKO-TEX", "Chemical Safety"], a: "OEKO-TEX Standard 100 tests textile products at all processing stages for over 300 harmful chemical substances, heavy metals, and prohibited AZO dyes." },
  { q: "What is GRS certification?", category: "CERTIFICATIONS", tags: ["GRS", "Recycled Content"], a: "GRS (Global Recycled Standard) verifies recycled material content (minimum 20%), chain of custody, chemical restrictions, and environmental processing standards." },
  { q: "How is Compliance Score calculated?", category: "BEST_PRACTICES", tags: ["Compliance Score", "Scoring Rules"], a: "Compliance Score is calculated deterministically on EasiTex using 4 weighted categories: Company Profile (15%), Product Info (15%), Manufacturing & Energy (35%), and Certifications & ESG (35%)." },
  { q: "Why does renewable energy matter?", category: "MANUFACTURING", tags: ["Renewable Energy", "Solar PV", "Scope 2"], a: "Switching to solar or green PPAs directly reduces Scope 2 emissions, lowers utility operational expenses, and increases compliance scores under ESPR and CSRD." },
  { q: "How often should LCA be updated?", category: "LCA", tags: ["LCA", "Update Frequency"], a: "Product LCA calculations should be updated annually, or whenever significant manufacturing changes occur (e.g. changing raw fiber supplier, dye house, or primary fuel source)." },
  { q: "What data is required for DPP?", category: "DIGITAL_PRODUCT_PASSPORT", tags: ["DPP Data", "Requirements"], a: "DPP requires product GTIN/UUID, brand name, fiber composition, carbon footprint (kg CO2e), water usage, tier 1-4 supplier locations, and repair/recycling instructions." },
  { q: "What certifications are mandatory in EU?", category: "CERTIFICATIONS", tags: ["EU Certifications", "Mandatory Laws"], a: "While GOTS and OEKO-TEX are voluntary standards, CE marking, REACH chemical compliance, and ESPR Digital Product Passports are legally mandatory in the EU market." },
  { q: "How can I reduce textile emissions?", category: "MANUFACTURING", tags: ["Decarbonization", "Emission Reduction"], a: "Reduce emissions by switching to GRS recycled fibers, installing rooftop solar PV, replacing coal/oil boilers with biomass, and recovering heat from dyeing effluent." },
  { q: "What is Circular Economy?", category: "SUSTAINABILITY", tags: ["Circular Economy", "Closed Loop"], a: "A Circular Economy is an industrial system designed to eliminate waste and pollution by keeping products and materials in high-value use through repair, reuse, and closed-loop recycling." },
  { q: "What is Double Materiality?", category: "REGULATIONS", tags: ["Double Materiality", "CSRD"], a: "Double Materiality requires enterprises to report both Impact Materiality (how operations affect environment/society) and Financial Materiality (how sustainability risks impact financials)." },
  { q: "What is ISO 14040?", category: "LCA", tags: ["ISO 14040", "LCA Framework"], a: "ISO 14040 describes the principles and framework for Life Cycle Assessment (LCA), including goal definition, inventory analysis, impact assessment, and interpretation." },
  { q: "What is ISO 14001?", category: "CERTIFICATIONS", tags: ["ISO 14001", "EMS"], a: "ISO 14001 specifies requirements for an Environmental Management System (EMS) that an organization can use to enhance its environmental performance and manage compliance obligations." },
  { q: "What is Zero Liquid Discharge (ZLD)?", category: "MANUFACTURING", tags: ["ZLD", "Wastewater Recycling"], a: "ZLD is an advanced wastewater treatment process that purifies and recycles 95-98% of industrial dye house effluent, leaving zero liquid waste discharged into waterways." },
  { q: "What is Green Claims Directive?", category: "REGULATIONS", tags: ["Green Claims", "Anti-Greenwashing"], a: "The EU Green Claims Directive mandates that all commercial environmental claims must be scientifically substantiated and verified by accredited independent auditors." },
  { q: "What is Microplastic Pollution in Textiles?", category: "SUSTAINABILITY", tags: ["Microplastics", "Synthetic Fibers"], a: "Microplastics are tiny synthetic fiber fragments shed from polyester and nylon garments during home washing, which accumulate in oceans and aquatic food chains." },
  { q: "What is Sustainable Cotton (Organic vs BCI)?", category: "SUSTAINABILITY", tags: ["Organic Cotton", "BCI"], a: "Organic cotton (GOTS) prohibits synthetic pesticides and GMO seeds. Better Cotton (BCI) promotes reduced pesticide and water usage without mandating 100% organic practices." },
  { q: "What is Chain of Custody?", category: "CERTIFICATIONS", tags: ["Chain of Custody", "Transaction Certificate"], a: "Chain of Custody tracks certified raw materials from origin farm to finished product through verified Transaction Certificates (TCs) issued at each supply chain step." },
  { q: "What is the 90-Day Action Plan?", category: "BEST_PRACTICES", tags: ["Action Plan", "Roadmap"], a: "The 90-Day Action Plan is a rule-based compliance roadmap generated on EasiTex that prioritizes high-impact sustainability tasks into 30, 60, and 90-day execution milestones." },
  { q: "How does EasiTex generate DPP QR Codes?", category: "DIGITAL_PRODUCT_PASSPORT", tags: ["DPP QR", "EasiTex"], a: "EasiTex automatically encodes your product's DPP GTIN payload into an ISO-compliant PNG QR code image stored under `src/uploads/dpp/` for placement on garment care labels." }
];

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  let seeded = 0;
  for (const item of faqs) {
    const slug = "faq-" + item.q.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
    const doc = {
      title: item.q,
      slug,
      category: item.category,
      contentType: "FAQ",
      difficulty: "BEGINNER",
      summary: item.a,
      content: `# Frequently Asked Question\n\n## Question\n${item.q}\n\n## Answer\n${item.a}\n\n## Related Keywords\n- ${item.tags.join("\n- ")}`,
      tags: item.tags,
      readingTime: 2,
      published: true,
      author: new mongoose.Types.ObjectId("65f1a2b3c4d5e6f7a8b9c0d1"),
      publishedAt: new Date()
    };
    await KnowledgeArticle.updateOne({ slug }, doc, { upsert: true });
    seeded++;
    console.log(`✅ [FAQ ${seeded}/30] Seeded: "${item.q}"`);
  }

  console.log(`\n🎉 Successfully seeded ${seeded} FAQs!`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
