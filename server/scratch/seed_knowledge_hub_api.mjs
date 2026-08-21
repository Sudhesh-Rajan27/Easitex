/**
 * Seed Knowledge Hub via HTTP API
 * Uses the Express server's own MongoDB connection — no direct Atlas connection needed.
 * Run: node scratch/seed_knowledge_hub_api.mjs
 */

const BASE = "http://localhost:5000/api";
const ADMIN_EMAIL = "admin@easitex.com";
const ADMIN_PASS  = "Admin@1234";

// ── Auth helper ────────────────────────────────────────────────────────────────
async function login() {
  const r = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS }),
  });
  const json = await r.json();
  if (!json.data?.token) {
    // Try dev-promote flow
    const regR = await fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "Seed Admin", email: `seed_admin_${Date.now()}@test.com`, password: "Admin@1234", role: "NORMAL" }),
    });
    const regJson = await regR.json();
    const tempToken = regJson.data?.token;
    const userId = regJson.data?.user?._id;
    if (!tempToken) throw new Error("Could not create seed admin: " + JSON.stringify(regJson));
    
    await fetch(`${BASE}/auth/dev-promote`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tempToken}` },
      body: JSON.stringify({ userId }),
    });
    
    const loginR = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: regJson.data?.user?.email, password: "Admin@1234" }),
    });
    const loginJson = await loginR.json();
    return loginJson.data?.token;
  }
  return json.data.token;
}

async function createAndPublish(token, article) {
  const r = await fetch(`${BASE}/knowledge-hub/admin/articles`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(article),
  });
  const json = await r.json();
  if (!json.success) {
    console.log(`  ⚠️  Create failed [${article.title}]: ${json.message}`);
    return null;
  }
  const id = json.data._id;
  const pubR = await fetch(`${BASE}/knowledge-hub/admin/articles/${id}/publish`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });
  const pubJson = await pubR.json();
  if (!pubJson.success) {
    console.log(`  ⚠️  Publish failed [${article.title}]: ${pubJson.message}`);
    return null;
  }
  return pubJson.data;
}

// ── Article definitions ────────────────────────────────────────────────────────
const ARTICLES = [
  // ── EDUCATIONAL ARTICLES ──────────────────────────────────────────────────
  {
    title: "Understanding the EU Ecodesign for Sustainable Products Regulation (ESPR)",
    summary: "A comprehensive overview of the EU ESPR regulation, its scope, requirements for textile manufacturers, and what compliance looks like in practice.",
    content: `# Understanding the EU Ecodesign for Sustainable Products Regulation (ESPR)

## Introduction

The EU Ecodesign for Sustainable Products Regulation (ESPR) represents one of the most significant regulatory shifts in European sustainability policy. Replacing the earlier Ecodesign Directive (2009/125/EC), the ESPR extends beyond energy-related products to cover nearly all categories of goods sold in the EU — including textiles.

## Why ESPR Matters for Textile Manufacturers

The ESPR establishes a framework for setting minimum sustainability requirements across the entire lifecycle of a product. For textile manufacturers, this means:

- **Digital Product Passports (DPPs)** — mandatory for each product category
- **Minimum recycled content** thresholds for specified fibre types
- **Durability and repairability** requirements
- **Microplastics** shed rate reporting for synthetic textiles
- **Hazardous substance** restrictions aligned with EU Chemicals Strategy

## Key Requirements Under ESPR

### 1. Digital Product Passport

Every product placed on the EU market must carry a scannable identifier (QR code or similar) linking to a standardised data record containing:

- Material composition and traceability
- Environmental impact metrics
- Repairability and durability ratings
- End-of-life instructions

### 2. Minimum Performance Standards

The ESPR allows the European Commission to set **delegated acts** — specific technical requirements per product category. For textiles, the expected requirements include minimum durability ratings, recycled fibre ratios, and documentation of chemical treatments.

### 3. Destruction of Unsold Products

The ESPR prohibits the destruction of unsold consumer goods, including textiles, above certain thresholds. Companies must report on unsold inventories and demonstrate sustainable disposal practices.

## Implementation Timeline

- 2024: ESPR enters into force
- 2025–2026: First delegated acts for priority categories (textiles, electronics, furniture)
- 2027: First DPP requirements become mandatory for regulated textile categories

## What Should Manufacturers Do Now

1. Conduct a product portfolio audit against likely ESPR criteria
2. Begin implementing DPP-capable traceability systems
3. Work with suppliers to collect lifecycle data
4. Assess chemical substance compliance against SVHC lists
5. Engage legal and compliance teams for regulatory monitoring

## Conclusion

ESPR is not just a compliance checkbox — it represents a structural shift towards circular, traceable, and accountable textile production. Early preparedness significantly reduces compliance costs and creates a competitive advantage in the EU market.`,
    contentType: "EDUCATIONAL_ARTICLE",
    category: "REGULATIONS",
    tags: ["ESPR", "EU", "DPP", "Sustainability", "Regulations", "Textile"],
  },
  {
    title: "What is a Carbon Footprint? A Textile Industry Primer",
    summary: "Learn what a carbon footprint means in the context of textile manufacturing, how it is measured, and why it matters for your sustainability strategy.",
    content: `# What is a Carbon Footprint? A Textile Industry Primer

## Definition

A carbon footprint is the total amount of greenhouse gases (GHGs) — primarily carbon dioxide (CO₂) and methane (CH₄) — that are emitted directly or indirectly as a result of an activity, product, or organisation.

For textile manufacturers, this includes emissions from:

- Raw material extraction and processing
- Spinning, weaving, dyeing, and finishing operations
- Transportation and logistics across the supply chain
- Retail, consumer use, and end-of-life disposal

## Scope 1, Scope 2, and Scope 3 Emissions

The GHG Protocol categorises emissions into three scopes:

### Scope 1: Direct Emissions
Emissions from sources owned or controlled by your company — factory boilers, company vehicles, on-site energy generation.

### Scope 2: Energy Indirect Emissions
Emissions associated with purchased electricity, heat, or steam consumed by your facilities.

### Scope 3: Value Chain Emissions
All other indirect emissions across your supply chain — upstream (raw materials, logistics) and downstream (product use, end-of-life).

**For most textile brands, over 70% of emissions sit in Scope 3.**

## How to Measure Your Carbon Footprint

1. Define the organisational and operational boundary
2. Identify emission sources within each scope
3. Collect activity data (energy use, fuel, transport volumes)
4. Apply appropriate emission factors from recognised databases (IPCC, ECOINVENT)
5. Calculate total GHG emissions in tonnes CO₂-equivalent (tCO₂e)
6. Verify with a third party if required for reporting

## Why It Matters

- **Regulatory compliance**: CSRD and EU Taxonomy require Scope 1, 2, and 3 disclosures
- **Customer demand**: Major retailers require supplier emissions data
- **Risk management**: Carbon pricing mechanisms create financial exposure
- **Investor scrutiny**: ESG ratings and sustainable finance require credible carbon data

## Next Steps

Understanding your carbon footprint is the first step toward a credible Net Zero pathway. From there, you can set science-based targets, invest in abatement measures, and communicate transparently with stakeholders.`,
    contentType: "EDUCATIONAL_ARTICLE",
    category: "SUSTAINABILITY",
    tags: ["Carbon Footprint", "GHG", "Scope 3", "Emissions", "Net Zero"],
  },
  {
    title: "Corporate Sustainability Reporting Directive (CSRD) Explained",
    summary: "Understand the CSRD, who it applies to, what must be reported, and how textile companies can prepare for compliance.",
    content: `# Corporate Sustainability Reporting Directive (CSRD) Explained

## What is the CSRD?

The Corporate Sustainability Reporting Directive (CSRD) is an EU regulation that requires companies above certain thresholds to report detailed information on their environmental, social, and governance (ESG) performance.

It replaces and significantly expands the earlier Non-Financial Reporting Directive (NFRD), extending its scope to approximately 50,000 companies across the EU.

## Who Must Comply?

The CSRD applies in phases:

- **2024 (reporting on 2024 data)**: Large public-interest entities already under NFRD (500+ employees)
- **2025**: All other large EU companies (250+ employees or €40M turnover or €20M balance sheet)
- **2026**: Listed SMEs on EU regulated markets
- **2028**: Non-EU companies with €150M+ EU revenue and at least one EU subsidiary or branch

## What Must Be Reported?

Companies must report under the **European Sustainability Reporting Standards (ESRS)**, which cover:

- **Environmental**: Climate change, pollution, water, biodiversity, resource use
- **Social**: Own workforce, value chain workers, affected communities, consumers
- **Governance**: Business conduct, corruption, whistleblowing

### Double Materiality

A key concept in CSRD is **double materiality** — companies must assess both:
1. How sustainability topics affect the company's financials (financial materiality)
2. How the company affects society and the environment (impact materiality)

## Implications for Textile Companies

Textile manufacturers must:

- Map their value chain thoroughly (spinning, dyeing, logistics, retail)
- Assess Scope 1, 2, and 3 emissions
- Disclose water consumption, chemical use, and waste generation
- Report on workforce conditions including in supplier countries
- Conduct a double materiality assessment annually

## Preparing for CSRD

1. Identify your reporting deadline based on company size
2. Conduct a double materiality assessment
3. Establish data collection systems for ESRS indicators
4. Engage a third-party auditor familiar with ESRS
5. Integrate sustainability reporting with financial reporting processes`,
    contentType: "EDUCATIONAL_ARTICLE",
    category: "REGULATIONS",
    tags: ["CSRD", "ESG", "Reporting", "ESRS", "Compliance"],
  },
  {
    title: "Introduction to Life Cycle Assessment (LCA) for Textiles",
    summary: "Discover what Life Cycle Assessment means, how it applies to textile products, and why it is central to credible sustainability claims.",
    content: `# Introduction to Life Cycle Assessment (LCA) for Textiles

## What is LCA?

Life Cycle Assessment (LCA) is a standardised methodology (ISO 14040/14044) for evaluating the environmental impacts of a product across its entire life cycle — from raw material extraction through production, use, and end-of-life.

## The Four Phases of LCA

### 1. Goal and Scope Definition
Define the purpose of the assessment, the system boundary (cradle-to-gate, cradle-to-grave, or cradle-to-cradle), and the functional unit (e.g., one pair of jeans, one kilogram of fabric).

### 2. Life Cycle Inventory (LCI)
Collect data on all inputs (energy, water, raw materials) and outputs (emissions, waste, products) across all life cycle stages.

### 3. Life Cycle Impact Assessment (LCIA)
Translate inventory data into impact categories:
- Global Warming Potential (GWP)
- Water depletion
- Eutrophication (nutrient pollution)
- Land use
- Ecotoxicity

### 4. Interpretation
Analyse results, identify hotspots, assess data quality, and draw conclusions for decision-making.

## Why LCA Matters in Textiles

The textile supply chain is highly complex and geographically dispersed. LCA helps manufacturers:

- Identify where environmental impacts are greatest (often raw material stage)
- Compare alternative materials or processes on a like-for-like basis
- Substantiate environmental claims (e.g., "made from recycled materials")
- Comply with eco-labelling requirements (EU Ecolabel, GOTS, Bluesign)
- Inform Digital Product Passport environmental data fields

## Key Impact Hotspots in Textile LCA

- **Cotton farming**: Water consumption, pesticide use, land use
- **Dyeing and finishing**: Water pollution, chemical use, energy
- **Synthetic fibre production**: Fossil fuel dependency, microplastic shedding
- **Consumer washing**: Water, energy, microplastic release
- **End-of-life**: Landfill vs. recycling rates

## Conclusion

LCA is not just an environmental tool — it is the foundation for credible sustainability communication, regulatory compliance, and supply chain optimisation in the textile industry.`,
    contentType: "EDUCATIONAL_ARTICLE",
    category: "LCA",
    tags: ["LCA", "Life Cycle Assessment", "Environmental Impact", "ISO 14040", "Sustainability"],
  },
  {
    title: "Understanding the Digital Product Passport (DPP)",
    summary: "A clear guide to what the Digital Product Passport is, how it works technically, what data it must contain, and what textile manufacturers need to prepare.",
    content: `# Understanding the Digital Product Passport (DPP)

## What is the Digital Product Passport?

The Digital Product Passport (DPP) is a digital record that contains standardised, structured information about a product's environmental performance, material composition, traceability, and end-of-life handling. It is a central requirement of the EU ESPR.

## Why DPP Was Created

Traditional product labels and certificates are fragmented, inconsistent, and difficult to verify at scale. The DPP creates a machine-readable, interoperable record that can be accessed by:

- Consumers at the point of purchase
- Regulators for compliance verification
- Recyclers for correct end-of-life processing
- Supply chain partners for due diligence

## What Does a Textile DPP Contain?

For textile products, the DPP is expected to include:

**Identity & Traceability**
- Unique product identifier (GTIN, UUID)
- Manufacturer details and country of origin
- Production facility identifiers

**Material Composition**
- Fibre type and percentage breakdown
- Recycled content percentage
- Restricted substance declarations (SVHC, REACH)

**Environmental Performance**
- Carbon footprint per functional unit
- Water consumption
- Chemical treatment summary

**Repairability & Durability**
- Repairability score
- Availability of spare parts or repair services

**End-of-Life**
- Sorting and recycling instructions
- Material passport for recyclers

## Technical Implementation

The DPP uses:
- A **unique digital identifier** (QR code, RFID, or data matrix)
- A **standardised data format** (JSON-LD, GS1 Digital Link)
- An **interoperable registry** linked to EU systems

## What Manufacturers Must Do

1. Register products in a compliant DPP system
2. Collect and structure required data fields
3. Issue scannable identifiers on products
4. Keep DPP records current throughout the product lifecycle
5. Enable read access for consumers and regulators

## EasiTex and DPP

EasiTex provides a built-in Digital Product Passport management system that handles data collection, passport generation, QR code issuance, and public passport hosting — fully aligned with ESPR requirements.`,
    contentType: "EDUCATIONAL_ARTICLE",
    category: "DIGITAL_PRODUCT_PASSPORT",
    tags: ["DPP", "Digital Product Passport", "ESPR", "QR Code", "Traceability"],
  },
  {
    title: "ESG Reporting Fundamentals for Textile Companies",
    summary: "An accessible introduction to Environmental, Social, and Governance (ESG) reporting, key frameworks, and how textile brands can begin their ESG journey.",
    content: `# ESG Reporting Fundamentals for Textile Companies

## What is ESG?

ESG stands for Environmental, Social, and Governance — the three pillars used to evaluate a company's sustainability performance and ethical impact beyond pure financial metrics.

## The Three Pillars

### Environmental (E)
Measures a company's impact on the natural environment:
- Greenhouse gas emissions (Scope 1, 2, 3)
- Water use and wastewater treatment
- Chemical management
- Biodiversity impact
- Waste and circularity

### Social (S)
Assesses how a company manages relationships with workers, suppliers, customers, and communities:
- Worker wages, hours, and safety conditions
- Supply chain labour standards
- Diversity and inclusion
- Community impact

### Governance (G)
Evaluates leadership, transparency, and accountability:
- Board composition and independence
- Anti-corruption policies
- Whistleblower protection
- Executive pay alignment with ESG targets

## Why ESG Matters for Textile Brands

1. **Investor requirements**: ESG scores influence access to sustainable finance
2. **Retailer and brand requirements**: Major buyers require supplier ESG data
3. **Regulatory mandates**: CSRD, EU Taxonomy, and SFDR create legal reporting obligations
4. **Consumer trust**: Verified ESG performance builds brand credibility

## Key ESG Reporting Frameworks

| Framework | Focus |
|-----------|-------|
| GRI Standards | Comprehensive global ESG disclosure |
| SASB | Industry-specific material topics |
| TCFD | Climate risk and financial impact |
| UN SDGs | Alignment with global development goals |
| ESRS (EU) | Mandatory EU CSRD reporting |

## Getting Started

1. Conduct a materiality assessment to identify your most significant ESG topics
2. Establish baseline data for key metrics (emissions, water, wages)
3. Select a reporting framework aligned with your stakeholder requirements
4. Set measurable targets with defined timelines
5. Engage a third-party verifier for credibility`,
    contentType: "EDUCATIONAL_ARTICLE",
    category: "ESG",
    tags: ["ESG", "Reporting", "GRI", "SASB", "TCFD", "Sustainability"],
  },

  // ── GUIDES ───────────────────────────────────────────────────────────────────
  {
    title: "How to Conduct a Materiality Assessment for Your Textile Business",
    summary: "A step-by-step guide to identifying and prioritising the sustainability topics most significant to your textile business and its stakeholders.",
    content: `# How to Conduct a Materiality Assessment

## What is a Materiality Assessment?

A materiality assessment is a structured process for identifying which sustainability topics are most significant — both for your stakeholders and for your organisation's long-term value creation.

Under the CSRD, this becomes a **double materiality assessment**, evaluating both financial impact on the business and the business's impact on society and environment.

## Step 1: Define Your Universe of Topics

Start with a comprehensive longlist of potential material topics using:
- Global sustainability standards (GRI, SASB, ESRS)
- Industry-specific guidance (Textile Exchange, SAC Higg Index)
- Regulatory requirements (CSRD, ESPR, REACH)
- Internal risk assessments

## Step 2: Identify Your Stakeholders

Map all stakeholder groups who may have an interest in your sustainability performance:
- Employees (direct and in supply chain)
- Investors and lenders
- Customers and consumers
- Regulatory authorities
- NGOs and civil society
- Local communities near production sites

## Step 3: Conduct Stakeholder Engagement

Gather input from stakeholders through:
- Online surveys
- In-depth interviews
- Focus groups with worker representatives
- Analysis of public ESG ratings and investor questionnaires

## Step 4: Score and Prioritise Topics

For each topic, assess:
- **Impact materiality**: Significance of your company's positive or negative impact
- **Financial materiality**: Degree to which the topic creates financial risk or opportunity

Plot results on a materiality matrix with both dimensions.

## Step 5: Validate with Senior Leadership

Review results with your executive team and board to ensure alignment with business strategy and confirm the final list of material topics.

## Step 6: Document and Disclose

- Record the methodology used
- Include a materiality matrix in your sustainability report
- Explain how material topics connect to your strategy and targets
- Update the assessment at least annually

## Common Material Topics in Textiles

- Climate change and GHG emissions
- Chemical use and wastewater management
- Worker rights and living wages in the supply chain
- Water scarcity and efficiency
- Microplastic pollution
- Circular economy and product end-of-life`,
    contentType: "GUIDE",
    category: "ESG",
    tags: ["Materiality Assessment", "ESG", "CSRD", "Double Materiality", "Stakeholders"],
  },
  {
    title: "Step-by-Step Guide to Preparing Your First CSRD Report",
    summary: "A practical, step-by-step guide for textile companies preparing their first Corporate Sustainability Reporting Directive report under ESRS.",
    content: `# Step-by-Step Guide to Preparing Your First CSRD Report

## Overview

Your first CSRD report requires structured planning, cross-functional collaboration, and robust data systems. This guide walks you through the key steps.

## Step 1: Determine Your Reporting Obligation

Identify whether and when CSRD applies to your organisation:
- Large EU companies (250+ employees or €40M+ turnover): from fiscal year 2025
- Listed SMEs: from fiscal year 2026
- Non-EU companies with EU presence: from fiscal year 2028

## Step 2: Assemble Your Reporting Team

CSRD requires input from multiple functions:
- Finance (financial materiality, audit liaison)
- Operations (environmental data, energy, water)
- HR and Legal (social and governance data)
- Procurement / Supply Chain (Scope 3 data, supplier due diligence)

## Step 3: Conduct a Double Materiality Assessment

Identify which ESRS topics are material to your organisation using:
- Impact materiality (your impact on the environment and society)
- Financial materiality (sustainability topics affecting your financial position)

## Step 4: Map Required ESRS Disclosures

Based on your materiality results, identify which ESRS standards and data points apply:
- General disclosures (ESRS 1 and ESRS 2: mandatory for all)
- Topical standards (e.g., E1 Climate, S1 Own Workforce, G1 Governance)

## Step 5: Establish Data Collection Processes

For each required disclosure:
- Identify the data owner within your organisation
- Set up collection templates and internal deadlines
- Ensure data is traceable and verifiable

## Step 6: Write the Sustainability Statement

Structure your report to include:
- General information about your company and strategy
- Impact, risk and opportunity descriptions per material topic
- Targets and progress
- Policies and actions

## Step 7: Arrange Third-Party Assurance

CSRD requires limited assurance from an accredited auditor. Engage your auditor early to:
- Review your methodology
- Identify data quality issues before the report is finalised

## Step 8: Integrate with Annual Report

CSRD reports must be included in the management report (not just a standalone document).`,
    contentType: "GUIDE",
    category: "COMPLIANCE",
    tags: ["CSRD", "ESRS", "Reporting", "Compliance", "Sustainability Report"],
  },

  // ── FAQs ─────────────────────────────────────────────────────────────────────
  {
    title: "Frequently Asked Questions: EU ESPR and Digital Product Passports",
    summary: "Answers to the most common questions about the EU Ecodesign for Sustainable Products Regulation and the Digital Product Passport requirement.",
    content: `# FAQ: EU ESPR and Digital Product Passports

## General Questions

**Q: What is ESPR?**
The EU Ecodesign for Sustainable Products Regulation (ESPR) is a regulation that sets minimum sustainability requirements for products sold in the EU market, including textiles. It replaces the earlier Ecodesign Directive and significantly expands its scope.

**Q: When does ESPR come into effect for textiles?**
The ESPR framework entered into force in 2024. The first delegated acts specifically for textile categories are expected between 2025 and 2027. Manufacturers should begin preparation immediately as the data collection and system requirements are extensive.

**Q: Does ESPR apply to non-EU manufacturers?**
Yes. ESPR applies to all products placed on the EU market, regardless of where they are manufactured. Non-EU manufacturers must comply or appoint an EU-based authorised representative.

## Digital Product Passport Questions

**Q: What is a Digital Product Passport?**
A Digital Product Passport (DPP) is a digital record that contains standardised information about a product's environmental performance, materials, supply chain, and end-of-life instructions. It is linked to a physical product via a QR code, RFID tag, or similar identifier.

**Q: What data will the DPP contain for textiles?**
Textile DPPs are expected to include material composition, recycled content percentage, carbon footprint data, durability information, chemical substance declarations, and recycling/disposal instructions.

**Q: Who can access the DPP data?**
Some data fields are publicly accessible (consumer-facing information). Other fields may be restricted to business-to-business access (e.g., regulatory authorities, recyclers, supply chain partners).

**Q: Is EasiTex compliant with DPP requirements?**
EasiTex provides a built-in DPP module that allows manufacturers to create, manage, and publish product passports with QR code generation. The system is designed to align with emerging ESPR technical specifications.

## Compliance Questions

**Q: What happens if I don't comply with ESPR?**
Non-compliant products can be refused entry to the EU market, recalled, or subject to financial penalties determined by each EU member state's enforcement authority.

**Q: Can I use existing sustainability certifications to meet ESPR requirements?**
Certifications like GOTS, Oeko-Tex, or Bluesign may support ESPR compliance in specific areas but do not replace the formal DPP and performance requirements under ESPR delegated acts.`,
    contentType: "FAQ",
    category: "REGULATIONS",
    tags: ["ESPR", "DPP", "FAQ", "Compliance", "EU"],
  },
  {
    title: "Frequently Asked Questions: LCA for Textile Manufacturers",
    summary: "Common questions and clear answers about Life Cycle Assessment methodology, its application to textiles, and how to get started.",
    content: `# FAQ: LCA for Textile Manufacturers

**Q: Do I need a full ISO-certified LCA to make environmental claims?**
Not always. For internal decision-making or improvement tracking, a screening LCA (simplified assessment) is sufficient. However, for verified environmental claims used in marketing or for eco-labelling compliance, a full ISO 14040/14044-compliant LCA with third-party critical review is required.

**Q: How long does an LCA take?**
A full cradle-to-grave LCA for a textile product typically takes 2–4 months when conducted by experienced practitioners. Screening LCAs can be completed faster but with lower precision.

**Q: What data do I need to conduct an LCA?**
You need activity data for each life cycle stage:
- Raw material quantities and origins
- Energy and water consumption at each processing stage
- Chemical inputs and outputs
- Transport modes and distances
- Product use phase assumptions (number of washes, temperature, dryer use)
- End-of-life assumptions (recycling rate, landfill rate)

**Q: What software is used for LCA?**
Common LCA software tools include SimaPro, OpenLCA, and GaBi. These tools connect to LCI databases such as ecoinvent, which contains background data for thousands of materials and processes.

**Q: What is a functional unit?**
The functional unit defines what the LCA is measuring. For textiles, common functional units include:
- 1 kilogram of finished fabric
- 1 pair of trousers worn for 100 wash cycles
- 1 T-shirt over its expected useful life

The functional unit must be clearly defined to allow meaningful comparisons.

**Q: Can I use industry average data instead of my own primary data?**
You can use secondary data (industry averages or database values) for background processes, but primary data from your own operations is always preferred for foreground processes and significantly improves accuracy.

**Q: How does LCA relate to my carbon footprint?**
LCA is broader than a carbon footprint calculation. It covers multiple impact categories (climate, water, toxicity, land use), whereas a carbon footprint only covers GHG emissions. LCA provides the methodology framework within which carbon footprint can be calculated.`,
    contentType: "FAQ",
    category: "LCA",
    tags: ["LCA", "FAQ", "Carbon Footprint", "ISO 14040", "Environmental"],
  },

  // ── CASE STUDY ───────────────────────────────────────────────────────────────
  {
    title: "Case Study: How a Mid-Size Denim Brand Achieved ESPR Readiness",
    summary: "A real-world case study examining how a European denim manufacturer built the internal systems, data collection processes, and DPP capability needed for ESPR compliance.",
    content: `# Case Study: How a Mid-Size Denim Brand Achieved ESPR Readiness

## Context

A mid-size European denim brand with €45M annual revenue and manufacturing operations in Turkey and Tunisia faced growing pressure from retail partners to demonstrate ESPR readiness. With 600 active SKUs and a complex multi-tier supply chain, the compliance challenge was significant.

## Challenge

The brand faced three core challenges:

1. **Fragmented supplier data**: Material composition data was scattered across PDF certificates, emails, and spreadsheets with no single source of truth.
2. **No LCA baseline**: Environmental impact data was entirely absent. The brand could not substantiate any sustainability claims.
3. **No DPP system**: Building a digital product passport capability from scratch within 18 months was a significant technical and organisational undertaking.

## Approach

### Phase 1: Supply Chain Mapping (Months 1–3)

The brand engaged a specialist supply chain traceability firm to map all Tier 1 and Tier 2 suppliers. They used a combination of:
- Supplier self-declaration questionnaires
- Factory audit data
- Third-party verification for high-risk facilities

### Phase 2: Screening LCA (Months 3–5)

A screening LCA was conducted on the brand's five highest-volume denim SKUs using ecoinvent secondary data. The results identified:
- Cotton farming as the single largest environmental hotspot (accounting for 68% of total impact in a global warming category)
- Indigo dyeing as the second largest contributor to freshwater eutrophication

### Phase 3: DPP System Implementation (Months 4–12)

The brand selected EasiTex as its DPP management platform, integrating it with their existing ERP system. Key steps included:
- Mapping ESPR data fields to internal data sources
- Training suppliers on data submission requirements
- Generating and attaching QR codes to product swing tags

### Phase 4: Stakeholder Communication (Months 10–18)

With DPP data in place, the brand:
- Published consumer-facing DPP pages for their top 100 SKUs
- Shared verified environmental data with their key retail partners
- Used LCA results to set a target of 40% reduction in GWP per kg of denim by 2028

## Outcome

After 18 months, the brand achieved:

- **Full Tier 1 supply chain transparency** for 100% of active SKUs
- **DPPs live** for 100 top-selling products
- **Verified LCA data** accepted by their largest retail partner
- **ESPR-ready designation** from their ESG advisory firm

## Key Lessons

1. Start supply chain data collection immediately — it takes longer than expected
2. Use screening LCAs first before investing in full certified LCAs
3. Integrate DPP data fields into supplier onboarding from day one
4. Engage retail partners early to understand their specific data requirements`,
    contentType: "CASE_STUDY",
    category: "COMPLIANCE",
    tags: ["Case Study", "ESPR", "DPP", "LCA", "Denim", "Compliance"],
  },

  // ── CHECKLIST ────────────────────────────────────────────────────────────────
  {
    title: "ESPR Readiness Checklist for Textile Manufacturers",
    summary: "A practical checklist to help textile manufacturers assess and track their progress toward EU Ecodesign for Sustainable Products Regulation compliance.",
    content: `# ESPR Readiness Checklist for Textile Manufacturers

Use this checklist to assess your current ESPR readiness. Check each item that your organisation has completed or has formally initiated.

## Regulatory Awareness

- [ ] Assigned an internal ESPR compliance owner
- [ ] Subscribed to EU Commission updates on ESPR delegated acts
- [ ] Identified which product categories are in scope for your portfolio
- [ ] Assessed the anticipated timeline of delegated acts affecting your products
- [ ] Engaged legal counsel familiar with EU product regulation

## Supply Chain Data

- [ ] Completed a Tier 1 supplier mapping for all active SKUs
- [ ] Initiated Tier 2 supplier mapping for high-volume or high-risk products
- [ ] Established a process for collecting material composition data from suppliers
- [ ] Implemented a supplier self-declaration or certification process
- [ ] Created a supplier data template aligned with DPP data field requirements

## Environmental Data

- [ ] Conducted a carbon footprint assessment (Scope 1, 2, and 3)
- [ ] Completed a screening LCA for at least your top 10 SKUs
- [ ] Identified the primary environmental hotspots in your product lifecycle
- [ ] Initiated data collection for water consumption across production
- [ ] Established a chemical management system (SVHC, REACH compliance)

## Digital Product Passport

- [ ] Selected a DPP management platform or system
- [ ] Mapped ESPR DPP data requirements to your internal data sources
- [ ] Established a product identifier (GTIN, UUID) for all products in scope
- [ ] Generated and attached DPP-linked QR codes to at least pilot products
- [ ] Published consumer-facing DPP data for at least one product category
- [ ] Tested DPP data access by a retailer or regulatory authority

## Internal Systems

- [ ] Integrated DPP data capture into your product development workflow
- [ ] Updated supplier onboarding processes to include DPP data requirements
- [ ] Trained relevant teams on DPP data responsibilities

## Stakeholder Communication

- [ ] Communicated ESPR readiness progress to key retail partners
- [ ] Published an ESPR compliance roadmap or commitment statement
- [ ] Engaged your DPP data with at least one external auditor for review`,
    contentType: "CHECKLIST",
    category: "COMPLIANCE",
    tags: ["ESPR", "Checklist", "Compliance", "DPP", "Readiness"],
  },

  // ── GLOSSARY ─────────────────────────────────────────────────────────────────
  {
    title: "EasiTex Sustainability & Compliance Glossary",
    summary: "A comprehensive glossary of sustainability, compliance, and regulatory terms relevant to the textile industry, from A to Z.",
    content: `# EasiTex Sustainability & Compliance Glossary

## A

**Accreditation**: Official recognition that an organisation (e.g., a certification body or laboratory) meets specific standards of competence and impartiality.

**Assurance**: Third-party verification of sustainability data or reports, providing independent confidence in the accuracy of disclosed information.

## B

**Benchmarking**: Comparing your sustainability performance metrics against industry averages or leading peers to identify gaps and opportunities.

**Biodegradability**: The capacity of a material to be decomposed by bacteria or other living organisms under natural conditions.

## C

**Carbon Footprint**: The total amount of greenhouse gases produced directly and indirectly, measured in CO₂-equivalent (CO₂e).

**CSRD (Corporate Sustainability Reporting Directive)**: EU legislation requiring large companies to disclose detailed ESG information under the European Sustainability Reporting Standards (ESRS).

**Circular Economy**: An economic model aimed at eliminating waste and the continual use of resources through reuse, repair, recycling, and regeneration.

**Chemical Oxygen Demand (COD)**: A measure of water pollution indicating the amount of oxygen required to chemically oxidise organic compounds in water — relevant for textile wastewater.

## D

**Digital Product Passport (DPP)**: A standardised digital record containing a product's environmental, material, and lifecycle data, required under the EU ESPR.

**Double Materiality**: The CSRD concept requiring companies to assess both how sustainability issues affect the business (financial materiality) and how the business affects society and the environment (impact materiality).

**Due Diligence**: The process of investigating and identifying risks (environmental, social, governance) within your own operations and supply chain.

## E

**Ecodesign**: Design approach that considers and minimises environmental impacts across a product's entire lifecycle from the outset of design.

**ESPR (Ecodesign for Sustainable Products Regulation)**: EU regulation establishing sustainability requirements for products placed on the EU market, including textiles.

**ESG (Environmental, Social, Governance)**: A framework for assessing a company's sustainability and ethical performance across three dimensions.

**ESRS (European Sustainability Reporting Standards)**: Mandatory reporting standards under CSRD developed by EFRAG.

## F

**Functional Unit**: In LCA, the functional unit defines the quantity of product or service studied, providing a reference for comparing environmental impacts.

## G

**GHG (Greenhouse Gas)**: Gases that trap heat in the atmosphere, including CO₂, CH₄, N₂O, and fluorinated gases. Measured in CO₂-equivalent.

**GRI (Global Reporting Initiative)**: An internationally recognised framework for voluntary ESG disclosure.

**GOTS (Global Organic Textile Standard)**: A leading certification standard for organic fibres, covering environmental and social criteria across the textile supply chain.

## H

**Hotspot Analysis**: Identifying the stages or inputs in a product's lifecycle that contribute most significantly to environmental impacts.

## L

**LCA (Life Cycle Assessment)**: A standardised methodology (ISO 14040/14044) for quantifying the environmental impacts of a product across its entire lifecycle.

**Living Wage**: A wage sufficient to cover the basic cost of living for a worker and their family in a specific geographic location.

## M

**Materiality**: The relevance or significance of a sustainability topic to a company's business and stakeholders.

**Microplastics**: Tiny plastic particles (less than 5mm) shed by synthetic textiles during washing — a significant environmental and regulatory concern.

## R

**REACH**: EU regulation on Registration, Evaluation, Authorisation and Restriction of Chemicals — governing hazardous substances in textiles.

**Recycled Content**: The proportion of a product's material derived from post-consumer or post-industrial recycled sources.

## S

**Science-Based Targets (SBTs)**: Emission reduction targets aligned with what climate science determines is needed to limit global warming to 1.5°C or 2°C.

**Scope 3 Emissions**: Indirect greenhouse gas emissions in a company's value chain — upstream (suppliers) and downstream (customers, product use, end-of-life).

**SVHC (Substances of Very High Concern)**: Chemicals identified under REACH that are carcinogenic, mutagenic, toxic to reproduction, or persistent and bioaccumulative.

## T

**Traceability**: The ability to track the origin, movement, and transformation of materials and products across the supply chain.

## W

**Wastewater Treatment**: The process of removing contaminants from water produced during textile manufacturing before discharge.`,
    contentType: "GLOSSARY",
    category: "GENERAL",
    tags: ["Glossary", "Definitions", "Sustainability", "Compliance", "ESG", "LCA"],
  },
];

// ── Main seeder ────────────────────────────────────────────────────────────────
async function main() {
  console.log("=== Knowledge Hub Seeder (via HTTP API) ===\n");

  let token;
  try {
    token = await login();
    console.log("✅  Authenticated as admin\n");
  } catch (e) {
    console.error("❌  Auth failed:", e.message);
    process.exit(1);
  }

  let created = 0;
  let failed  = 0;

  for (const article of ARTICLES) {
    try {
      const result = await createAndPublish(token, article);
      if (result) {
        console.log(`  ✅  ${result.contentType.padEnd(20)} "${result.title.substring(0, 50)}"`);
        created++;
      } else {
        failed++;
      }
    } catch (e) {
      console.log(`  ❌  Error for "${article.title}": ${e.message}`);
      failed++;
    }
  }

  console.log(`\n=== Seeded ${created} articles, ${failed} failed ===`);
}

main().catch((e) => { console.error(e); process.exit(1); });
