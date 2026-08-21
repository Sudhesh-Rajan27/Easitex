import mongoose from "mongoose";
import KnowledgeArticle from "../modules/knowledge/model.js";

const MONGO_URI = "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster";

const articles = [
  // --- Sustainability Fundamentals (7) ---
  {
    title: "Sustainability in the Textile Industry: Challenges and Opportunities",
    category: "SUSTAINABILITY",
    contentType: "ARTICLE",
    difficulty: "BEGINNER",
    summary: "An overview of environmental impacts in textile manufacturing, water consumption, chemical usage, and sustainable transformation opportunities.",
    content: `# Sustainability in the Textile Industry: Challenges and Opportunities

## Introduction
The global textile and apparel industry accounts for approximately 8-10% of global carbon emissions and 20% of global industrial wastewater. As regulatory pressures intensify and consumer awareness grows, textile manufacturers must transition toward sustainable, low-carbon, and resource-efficient production models.

## Main Content & Industry Impact
1. **Water Consumption & Wastewater**: Traditional cotton cultivation and wet dyeing processes consume thousands of litres of water per kilogram of fabric. Industrial water recycling and waterless dyeing technologies (such as supercritical CO2 dyeing) represent critical solutions.
2. **Chemical Management**: Hazardous AZO dyes, heavy metals, and PFAS chemicals pose severe environmental and health risks. Implementing Zero Discharge of Hazardous Chemicals (ZDHC) frameworks is essential.
3. **Energy & Carbon Intensity**: Thermal energy for boilers and grid electricity for spinning mills drive Scope 1 and Scope 2 carbon footprints.

## Practical Examples
A denim mill in Europe reduced fresh water usage by 85% by installing closed-loop membrane bioreactors and switching to bio-based indigo dyes.

## Best Practices
- Implement real-time sub-metering for water and energy consumption.
- Transition to GOTS-certified organic cotton or Global Recycled Standard (GRS) polyester.
- Conduct chemical audits following OEKO-TEX Standard 100 guidelines.

## Common Mistakes
- Relying on self-declared 'eco' claims without third-party audit credentials.
- Neglecting Tier 2 and Tier 3 supplier emissions in Scope 3 reporting.

## Key Takeaways
Sustainability is no longer optional; it requires closed-loop water systems, clean energy adoption, and certified eco-materials across the supply chain.`,
    tags: ["Sustainability", "Textiles", "Water Footprint", "Eco Manufacturing"],
    readingTime: 6,
    published: true
  },
  {
    title: "Circular Economy in Fashion: Principles and Closed-Loop Systems",
    category: "SUSTAINABILITY",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Guide to circular design, mechanical and chemical textile recycling, upcycling, and eliminating textile waste.",
    content: `# Circular Economy in Fashion: Principles and Closed-Loop Systems

## Introduction
The traditional linear 'take-make-waste' model in apparel leads to 73% of post-consumer garments being incinerated or landfilled. Circular economy principles aim to design out waste, keep products and materials in use at their highest value, and regenerate natural systems.

## Core Circular Principles
- **Design for Longevity**: Utilizing durable weave structures, reinforced seams, and timeless design to extend garment lifespan.
- **Design for Disassembly**: Avoiding unseparable poly-cotton blends; using mono-materials or detachable zippers/buttons to facilitate mechanical recycling.
- **Closed-Loop Fiber Recycling**: Converting post-consumer garments back into virgin-quality fibers via chemical depolymerization or mechanical shredding.

## Practical Examples
A sportswear brand developed 100% monomaterial polyester jackets designed to be returned at end-of-life and remelted directly into new polyester yarn without quality degradation.

## Best Practices
- Standardize fabric blends to 100% single-fiber compositions (e.g. 100% organic cotton or 100% recycled PET).
- Integrate digital traceability tags (DPP/QR codes) identifying exact fiber compositions for automatic sorting by recyclers.

## Common Mistakes
- Blending elastane with cotton at rates above 5%, making mechanical recycling impossible with current industrial equipment.

## Key Takeaways
Circular fashion requires mono-material product design, take-back infrastructure, and automated fiber sorting technologies.`,
    tags: ["Circular Economy", "Recycling", "Mono-Materials", "Closed-Loop"],
    readingTime: 7,
    published: true
  },
  {
    title: "ESG Fundamentals for Textile and Apparel Enterprises",
    category: "ESG",
    contentType: "ARTICLE",
    difficulty: "BEGINNER",
    summary: "Understanding Environmental, Social, and Governance pillars in textile corporate strategy and investor reporting.",
    content: `# ESG Fundamentals for Textile and Apparel Enterprises

## Introduction
Environmental, Social, and Governance (ESG) criteria serve as the primary framework for evaluating an enterprise's ethical impact and financial risk exposure.

## The Three ESG Pillars
1. **Environmental (E)**: Scope 1-3 greenhouse gas emissions, water stewardship, hazardous waste disposal, and circular design.
2. **Social (S)**: Fair living wages, safe working conditions, gender equality, prohibition of forced labor, and community impact.
3. **Governance (G)**: Executive accountability, transparent ESG reporting, board diversity, anti-corruption policies, and supply chain audit oversight.

## Key Takeaways
A robust ESG strategy integrates environmental metrics with worker welfare standards and transparent corporate governance.`,
    tags: ["ESG", "Governance", "Social Responsibility", "Environmental Standards"],
    readingTime: 5,
    published: true
  },
  {
    title: "Understanding Carbon Footprint: Scope 1, Scope 2, and Scope 3 Emissions",
    category: "ESG",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Detailed breakdown of greenhouse gas accounting categories under the GHG Protocol for textile operations.",
    content: `# Understanding Carbon Footprint: Scope 1, Scope 2, and Scope 3 Emissions

## Introduction
Accurate greenhouse gas (GHG) accounting is essential for compliance with CSRD, ESPR, and science-based climate targets.

## Scope Definitions
- **Scope 1 (Direct Emissions)**: Emissions from fuel burned on-site (e.g., diesel boilers, natural gas generators, company vehicles).
- **Scope 2 (Indirect Energy Emissions)**: Emissions from purchased electricity, steam, heating, and cooling consumed by the facility.
- **Scope 3 (Value Chain Emissions)**: All other indirect emissions in the value chain, including raw material extraction, purchased goods, freight transportation, and end-of-life garment disposal. Scope 3 typically accounts for 80-90% of a textile enterprise's total carbon footprint.

## Key Takeaways
Measuring Scope 3 emissions requires primary data collection from tier 1-4 suppliers and standardized emission factor calculations.`,
    tags: ["Carbon Footprint", "Scope 1", "Scope 2", "Scope 3", "GHG Protocol"],
    readingTime: 7,
    published: true
  },
  {
    title: "Water Footprint Assessment in Textile Dyeing and Finishing",
    category: "SUSTAINABILITY",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Measuring blue, green, and grey water footprints in textile wet processing facilities.",
    content: `# Water Footprint Assessment in Textile Dyeing and Finishing

## Introduction
Textile processing is one of the most water-intensive industrial operations on earth, requiring up to 100-150 litres of water per kilogram of processed fabric.

## Water Footprint Components
- **Green Water**: Rainwater consumed during natural crop growth (e.g. rain-fed cotton).
- **Blue Water**: Surface and groundwater abstracted for industrial processing and irrigation.
- **Grey Water**: The volume of fresh water required to assimilate pollutants to meet environmental quality standards.

## Best Practices
Install closed-loop Reverse Osmosis (RO) and Zero Liquid Discharge (ZLD) systems to recycle up to 95% of dyeing effluent.`,
    tags: ["Water Footprint", "Dyeing", "Zero Liquid Discharge", "Wastewater"],
    readingTime: 6,
    published: true
  },
  {
    title: "Sustainable Manufacturing Practices for Modern Textile Mills",
    category: "MANUFACTURING",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Operational guidelines for energy efficiency, waste minimization, and lean green manufacturing in textile mills.",
    content: `# Sustainable Manufacturing Practices for Modern Textile Mills

## Operational Transformation Strategies
1. **Energy Efficiency**: Installing variable frequency drives (VFDs) on spinning motors, insulating steam pipelines, and recovering waste heat from dye bath effluent.
2. **Material Optimization**: Utilizing automated pattern cutting to minimize fabric scrap, and recycling selvedge waste.
3. **Chemical Substitution**: Replacing conventional PFC-based water repellents with bio-based, fluorine-free alternatives.`,
    tags: ["Sustainable Manufacturing", "Energy Efficiency", "Lean Green", "Textile Mills"],
    readingTime: 6,
    published: true
  },
  {
    title: "Renewable Energy Integration in Textile Production Facilities",
    category: "MANUFACTURING",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Transitioning textile facilities to rooftop solar, biomass boilers, and renewable Power Purchase Agreements (PPAs).",
    content: `# Renewable Energy Integration in Textile Production Facilities

## Decarbonizing Thermal and Electrical Energy
Textile processing facilities consume high electrical power for spinning and weaving, and thermal energy (steam) for wet processing.

## Key Renewable Technologies
- **Rooftop Solar PV Systems**: Ideal for large industrial mill rooftops, lowering Scope 2 electricity costs and carbon footprint.
- **Biomass Boilers**: Utilizing agricultural waste (e.g. rice husks, wood pellets) to generate industrial steam, replacing heavy fuel oil.
- **Green PPAs**: Contracting directly with regional solar or wind farms to procure 100% renewable grid power.`,
    tags: ["Renewable Energy", "Solar PV", "Biomass", "Decarbonization"],
    readingTime: 6,
    published: true
  },

  // --- European Regulations (5) ---
  {
    title: "EU ESPR Deep Dive: Ecodesign Criteria and Market Obligations",
    category: "REGULATIONS",
    contentType: "ARTICLE",
    difficulty: "ADVANCED",
    summary: "In-depth analysis of the EU Ecodesign for Sustainable Products Regulation (ESPR) legal framework and compliance timelines.",
    content: `# EU ESPR Deep Dive: Ecodesign Criteria and Market Obligations

## Legal Framework Overview
The EU Ecodesign for Sustainable Products Regulation (ESPR) (Regulation EU 2024/1781) establishes mandatory ecodesign requirements for all physical goods entering the EU single market.

## Mandatory Obligations
- **Durability & Repairability**: Minimum physical performance standards.
- **Digital Product Passport (DPP)**: Mandatory machine-readable product data layer.
- **Destruction Ban on Unsold Textiles**: Large enterprises must disclose and cease destruction of unsold apparel.`,
    tags: ["ESPR", "EU Regulations", "Ecodesign", "Legal Compliance"],
    readingTime: 8,
    published: true
  },
  {
    title: "Navigating CSRD: Corporate Sustainability Reporting Directive",
    category: "REGULATIONS",
    contentType: "ARTICLE",
    difficulty: "ADVANCED",
    summary: "Comprehensive guide to CSRD compliance, ESRS standards, and double materiality for apparel enterprises.",
    content: `# Navigating CSRD: Corporate Sustainability Reporting Directive

## Scope and Phase-in Timelines
The CSRD (Directive EU 2022/2464) mandates standardized ESG reporting for over 50,000 companies operating in or trading with the EU.

## Key ESRS Standards
- **ESRS E1**: Climate Change (Scope 1, 2, 3 GHG disclosures).
- **ESRS E5**: Resource Use and Circular Economy.
- **ESRS S1**: Own Workforce rights and workplace safety.`,
    tags: ["CSRD", "ESRS", "Double Materiality", "ESG Reporting"],
    readingTime: 8,
    published: true
  },
  {
    title: "Digital Product Passport Architecture under ESPR Rules",
    category: "DIGITAL_PRODUCT_PASSPORT",
    contentType: "ARTICLE",
    difficulty: "ADVANCED",
    summary: "Technical architecture, data attributes, and QR/RFID carrier requirements for Digital Product Passports.",
    content: `# Digital Product Passport Architecture under ESPR Rules

## System Architecture
The Digital Product Passport (DPP) creates a decentralized, verifiable product record accessed via an ISO/IEC 18004 QR code or RFID tag.

## Core Data Schema
- **Product Identification**: GTIN, UUID, Brand, Place of Manufacture.
- **Material Traceability**: Fiber composition, GOTS/GRS certificates.
- **Environmental Metrics**: Carbon footprint (kg CO2e), water usage.`,
    tags: ["DPP", "Digital Product Passport", "Traceability", "QR Code"],
    readingTime: 8,
    published: true
  },
  {
    title: "Extended Producer Responsibility (EPR) in the European Union",
    category: "REGULATIONS",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Understanding eco-contributions, textile waste collection, and producer liability under EU EPR legislation.",
    content: `# Extended Producer Responsibility (EPR) in the European Union

## Principles of Eco-Modulated EPR
EPR laws make producers financially responsible for the post-consumer collection, sorting, and recycling of textile products. Eco-modulation fees reward durable, recyclable garments with lower compliance tariffs.`,
    tags: ["EPR", "Waste Collection", "Eco-Modulation", "EU Law"],
    readingTime: 6,
    published: true
  },
  {
    title: "EU Green Claims Directive: Anti-Greenwashing Regulations",
    category: "REGULATIONS",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Rules governing environmental claims, eco-labels, and substantiation standards to prevent greenwashing.",
    content: `# EU Green Claims Directive: Anti-Greenwashing Regulations

## Mandatory Claims Verification
The Green Claims Directive requires all environmental claims (e.g. 'eco-friendly', 'carbon-neutral', '100% sustainable') to be independently verified by accredited certifiers backed by scientific LCA data prior to commercial publication.`,
    tags: ["Green Claims Directive", "Anti-Greenwashing", "Eco Labels"],
    readingTime: 6,
    published: true
  },

  // --- Textile Certifications (5) ---
  {
    title: "GOTS Certification Guide: Organic Textile Standards and Audits",
    category: "CERTIFICATIONS",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Complete reference for Global Organic Textile Standard (GOTS) Version 7.0 criteria and audit preparation.",
    content: `# GOTS Certification Guide: Organic Textile Standards and Audits

## Overview of GOTS 7.0
The Global Organic Textile Standard (GOTS) is the world's leading processing standard for textiles made from organic fibers.

## Key Requirements
- Minimum 70% certified organic fibers ('made with organic') or 95% ('organic').
- Absolute prohibition of toxic heavy metals, formaldehyde, and PFCs.
- Mandatory social criteria based on International Labour Organization (ILO) key conventions.`,
    tags: ["GOTS", "Organic Cotton", "Certification", "Textile Audits"],
    readingTime: 7,
    published: true
  },
  {
    title: "OEKO-TEX Standard 100: Chemical Safety and Harmful Substance Testing",
    category: "CERTIFICATIONS",
    contentType: "ARTICLE",
    difficulty: "BEGINNER",
    summary: "Understanding OEKO-TEX Standard 100 limit values, product classes, and laboratory testing protocols.",
    content: `# OEKO-TEX Standard 100: Chemical Safety Testing

## Four Product Classes
- **Class I**: Textiles for babies and toddlers up to 3 years.
- **Class II**: Textiles used close to skin (shirts, underwear).
- **Class III**: Textiles used away from skin (jackets, coats).
- **Class IV**: Furnishing materials (curtains, tablecloths).`,
    tags: ["OEKO-TEX", "Chemical Safety", "Substance Testing", "REACH"],
    readingTime: 6,
    published: true
  },
  {
    title: "Global Recycled Standard (GRS) and Recycled Claim Standard (RCS)",
    category: "CERTIFICATIONS",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Tracking chain of custody, Transaction Certificates (TC), and recycled content verification under GRS.",
    content: `# Global Recycled Standard (GRS) and Recycled Claim Standard (RCS)

## Chain of Custody & Transaction Certificates
GRS verifies recycled content (minimum 20% for GRS certification, 50% for GRS logo use) alongside social, environmental, and chemical requirements across the processing chain.`,
    tags: ["GRS", "RCS", "Recycled Content", "Transaction Certificates"],
    readingTime: 7,
    published: true
  },
  {
    title: "ISO 9001 Quality Management Systems in Textile Manufacturing",
    category: "CERTIFICATIONS",
    contentType: "ARTICLE",
    difficulty: "BEGINNER",
    summary: "Implementing ISO 9001 QMS processes to ensure consistent fabric quality and defect reduction.",
    content: `# ISO 9001 Quality Management Systems in Textile Manufacturing

## Principles of ISO 9001
Establishing standardized quality control checkpoints across spinning, weaving, wet processing, and garment inspection to ensure zero-defect production.`,
    tags: ["ISO 9001", "Quality Control", "QMS", "Textile Manufacturing"],
    readingTime: 5,
    published: true
  },
  {
    title: "ISO 14001 Environmental Management Systems Implementation",
    category: "CERTIFICATIONS",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Setting up ISO 14001 EMS framework for environmental aspects, compliance obligation, and continual improvement.",
    content: `# ISO 14001 Environmental Management Systems Implementation

## The Plan-Do-Check-Act (PDCA) Cycle
ISO 14001 provides a structured framework to identify environmental aspects (waste, energy, effluent), establish operational controls, and ensure legal compliance.`,
    tags: ["ISO 14001", "EMS", "Environmental Management", "ISO Audit"],
    readingTime: 6,
    published: true
  },

  // --- Life Cycle Assessment (3) ---
  {
    title: "Introduction to Life Cycle Assessment (LCA) in Fashion",
    category: "LCA",
    contentType: "ARTICLE",
    difficulty: "BEGINNER",
    summary: "Foundational guide to measuring garment environmental impacts from raw fiber cultivation to consumer care.",
    content: `# Introduction to Life Cycle Assessment (LCA) in Fashion

## What is Product LCA?
Life Cycle Assessment (LCA) evaluates the environmental burdens associated with a product across all stages: raw material extraction, processing, garment manufacture, distribution, consumer use, and end-of-life.`,
    tags: ["LCA", "Life Cycle Assessment", "Environmental Impact", "Fashion"],
    readingTime: 6,
    published: true
  },
  {
    title: "ISO 14040 and ISO 14044 Standards for LCA Execution",
    category: "LCA",
    contentType: "ARTICLE",
    difficulty: "ADVANCED",
    summary: "Technical rules for defining functional units, system boundaries, Allocation rules, and Data Quality Indicators (DQI).",
    content: `# ISO 14040 and ISO 14044 Standards for LCA Execution

## Standardized Methodology
- **ISO 14040**: Principles and framework.
- **ISO 14044**: Requirements and guidelines for Inventory Analysis (LCI) and Impact Assessment (LCIA).`,
    tags: ["ISO 14040", "ISO 14044", "LCA Methodology", "ISO Standard"],
    readingTime: 7,
    published: true
  },
  {
    title: "Strategies for Improving Product Environmental Performance",
    category: "LCA",
    contentType: "ARTICLE",
    difficulty: "INTERMEDIATE",
    summary: "Actionable strategies to reduce carbon, water, and waste footprints identified during LCA studies.",
    content: `# Strategies for Improving Product Environmental Performance

## Decarbonization Hotspot Strategies
1. **Material Switching**: Replacing virgin polyester with 100% GRS recycled polyester reduces raw material carbon impact by up to 50%.
2. **Low-Liquor Dyeing**: Using air-jet dyeing machines reduces water and thermal energy consumption by 40%.`,
    tags: ["Environmental Performance", "Carbon Reduction", "LCA Improvement"],
    readingTime: 6,
    published: true
  }
];

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGO_URI);
  console.log("Connected!");

  let seeded = 0;
  for (const a of articles) {
    const slug = a.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
    await KnowledgeArticle.updateOne(
      { slug },
      { ...a, slug, author: new mongoose.Types.ObjectId("65f1a2b3c4d5e6f7a8b9c0d1"), publishedAt: new Date() },
      { upsert: true }
    );
    seeded++;
    console.log(`✅ [ARTICLE ${seeded}/20] Seeded: ${a.title}`);
  }

  console.log(`\n🎉 Successfully seeded ${seeded} Educational Articles!`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
