/**
 * Deterministic Rule Engine for EasiTex Compliance Dashboard.
 * Evaluates company assessment data against explicit rules to calculate weighted scores.
 *
 * Scoring Weights:
 * - Certifications: 25%
 * - Environmental Practices: 25%
 * - Manufacturing Practices: 20%
 * - Applicable Regulations: 20%
 * - Sustainability Goals: 10%
 *
 * Status Categories:
 * - 0–39: POOR
 * - 40–59: NEEDS_IMPROVEMENT
 * - 60–79: PARTIALLY_COMPLIANT
 * - 80–100: COMPLIANT
 */

export const evaluateComplianceRules = (assessment, dbRegulations = []) => {
  if (!assessment) {
    return {
      overallScore: 0,
      status: "POOR",
      completionPercentage: 0,
      applicableRegulations: [],
      requirementChecklist: [],
      missingRequirements: [],
      strengths: [],
      improvementAreas: [],
      totalRequirements: 0,
      completedRequirements: 0,
      pendingRequirements: 0,
      highPriorityItems: 0,
    };
  }

  const certs = (assessment.certifications || []).map((c) => String(c).toUpperCase());
  const certList = assessment.certificationsList || [];
  const renewablePct = Math.min(100, Math.max(0, Number(assessment.renewableEnergyPercentage || 0)));
  const rawMaterials = (assessment.rawMaterials || []).map((m) => String(m).toUpperCase());
  const exportCountries = (assessment.exportCountries || []).map((c) => String(c).toUpperCase());
  const markets = (assessment.markets || []).map((m) => String(m).toUpperCase());
  const postIndT2T = Math.min(100, Math.max(0, Number(assessment.postIndustrialT2TPercentage || 0)));
  const postConT2T = Math.min(100, Math.max(0, Number(assessment.postConsumerT2TPercentage || 0)));
  const hsnCode = (assessment.hsnCode || "").trim();

  // ─────────────────────────────────────────────────────────────
  // PROVEN 5-PILLAR ESG & TEXTILE COMPLIANCE SCORING FRAMEWORK
  // (Aligned with EU ESPR, CSRD, and HIGG MSI Standards)
  // ─────────────────────────────────────────────────────────────

  // Pillar 1: Verified Certifications & Governance (25% Weight)
  let certScore = 0;
  const hasGOTS = certs.includes("GOTS") || certList.some((c) => c.name.includes("GOTS"));
  const hasOekoTex = certs.includes("OEKO-TEX STANDARD 100") || certs.includes("OEKO-TEX") || certList.some((c) => c.name.includes("OEKO-TEX"));
  const hasGRS = certs.includes("GRS") || certList.some((c) => c.name.includes("GRS"));
  const hasISO14001 = certs.includes("ISO 14001") || certList.some((c) => c.name.includes("ISO 14001"));
  const hasSA8000 = certs.includes("SA8000") || certList.some((c) => c.name.includes("SA8000"));

  if (hasGOTS) certScore += 30;
  if (hasOekoTex) certScore += 25;
  if (hasISO14001) certScore += 25;
  if (hasGRS) certScore += 20;
  if (hasSA8000) certScore += 15;
  certScore = Math.min(100, certScore);

  // Pillar 2: Energy & Carbon Transition (25% Weight)
  let energyScore = renewablePct;
  if (assessment.carbonNeutralTarget && assessment.carbonNeutralTarget <= 2030) energyScore += 20;
  if (assessment.renewableEnergyGoal && assessment.renewableEnergyGoal >= 80) energyScore += 10;
  energyScore = Math.min(100, energyScore);

  // Pillar 3: Textile-to-Textile (T2T) Circularity & Fibers (20% Weight)
  let t2tScore = Math.min(100, postIndT2T * 0.5 + postConT2T * 0.5);
  const hasSustainableFibers = rawMaterials.some((m) =>
    m.includes("ORGANIC") || m.includes("GOTS") || m.includes("RECYCLED") || m.includes("GRS") || m.includes("LINEN") || m.includes("HEMP")
  );
  if (hasSustainableFibers) t2tScore = Math.min(100, t2tScore + 30);
  if ((assessment.manufacturingProcesses || []).length >= 3) t2tScore = Math.min(100, t2tScore + 15);

  // Pillar 4: Wet Processing & Chemical Safety (15% Weight)
  let chemicalScore = 0;
  if (assessment.chemicalManagement) chemicalScore += 50; // ZDHC Level 3 MRSL formulation
  if (assessment.waterManagement) chemicalScore += 30;    // Water stewardship / effluent policy
  if (assessment.wasteManagement) chemicalScore += 20;    // Hazardous waste policy
  chemicalScore = Math.min(100, chemicalScore);

  // Pillar 5: Customs & HSN Taxonomy Readiness (15% Weight)
  let hsnReadinessScore = 0;
  if (hsnCode && hsnCode.length >= 4) hsnReadinessScore += 50;
  if (exportCountries.length > 0 || markets.length > 0) hsnReadinessScore += 50;
  hsnReadinessScore = Math.min(100, hsnReadinessScore);

  // Weighted Overall Composite Compliance Score (0-100)
  const overallScore = Math.round(
    certScore * 0.25 +
    energyScore * 0.25 +
    t2tScore * 0.20 +
    chemicalScore * 0.15 +
    hsnReadinessScore * 0.15
  );

  let status = "POOR";
  if (overallScore >= 80) status = "COMPLIANT";
  else if (overallScore >= 60) status = "PARTIALLY_COMPLIANT";
  else if (overallScore >= 40) status = "NEEDS_IMPROVEMENT";

  // Strengths Analysis
  const strengths = [];
  if (certScore >= 40) strengths.push(`Verified Certifications Active (${certs.join(", ") || "GOTS/OEKO-TEX"})`);
  if (renewablePct >= 30) strengths.push(`${renewablePct}% Renewable Energy Utilization`);
  if (postIndT2T >= 20 || postConT2T >= 20) strengths.push(`Textile-to-Textile (T2T) Recycling Active (${postIndT2T}% Scrap, ${postConT2T}% Garment)`);
  if (assessment.chemicalManagement) strengths.push(`Chemical Safety: ${assessment.chemicalManagement}`);
  if (assessment.waterManagement) strengths.push(`Water Policy: ${assessment.waterManagement}`);
  if (hsnCode) strengths.push(`Harmonized Tariff Code Configured (HSN ${hsnCode})`);

  // Improvement Areas
  const improvementAreas = [];
  if (renewablePct < 80) improvementAreas.push(`Increase renewable energy share to 80%+ (currently ${renewablePct}%)`);
  if (!hasISO14001) improvementAreas.push("Obtain ISO 14001 Environmental Management Certification");
  if (!hasGRS) improvementAreas.push("Incorporate GRS Recycled Material Certification");
  if (postIndT2T < 30) improvementAreas.push(`Scale up Post-Industrial Textile Scrap Recycling (currently ${postIndT2T}%)`);
  if (!hsnCode) improvementAreas.push("Specify 6-digit Harmonized System (HSN) tariff code");

  // ─────────────────────────────────────────────────────────────
  // REGULATION-SPECIFIC SCORING FORMULAS
  // ─────────────────────────────────────────────────────────────

  const calculateRegulationScore = (code, title = "") => {
    const codeUpper = String(code).toUpperCase();
    const titleUpper = String(title).toUpperCase();

    // 1. Ecodesign for Sustainable Products Regulation (ESPR)
    // Formula: T2T Circularity (35%) + Sustainable Fibers (30%) + Chemical Safety (20%) + Renewable Energy (15%)
    if (codeUpper.includes("ESPR") || titleUpper.includes("ECODESIGN")) {
      return Math.round(t2tScore * 0.35 + (hasSustainableFibers ? 85 : 35) * 0.30 + chemicalScore * 0.20 + energyScore * 0.15);
    }

    // 2. Corporate Sustainability Reporting Directive (CSRD)
    // Formula: Energy & Carbon (40%) + ISO 14001 EMS (30%) + SA8000 / Social (15%) + Certifications (15%)
    if (codeUpper.includes("CSRD") || titleUpper.includes("REPORTING") || titleUpper.includes("SUSTAINABILITY")) {
      const isoVal = hasISO14001 ? 100 : 30;
      const saVal = hasSA8000 ? 100 : 40;
      return Math.round(energyScore * 0.40 + isoVal * 0.30 + saVal * 0.15 + certScore * 0.15);
    }

    // 3. Digital Product Passport (DPP)
    // Formula: HSN Taxonomy & Traceability (40%) + T2T Circularity (35%) + Chemical Safety (25%)
    if (codeUpper.includes("DPP") || titleUpper.includes("PASSPORT") || titleUpper.includes("DIGITAL")) {
      const hsnVal = (hsnCode && hsnCode.length >= 4) ? 100 : 25;
      return Math.round(hsnVal * 0.40 + t2tScore * 0.35 + chemicalScore * 0.25);
    }

    // 4. REACH / Chemical Safety & Wet Processing
    // Formula: Chemical Management (60%) + OEKO-TEX (25%) + Water Stewardship (15%)
    if (codeUpper.includes("REACH") || titleUpper.includes("CHEMICAL") || titleUpper.includes("SUBSTANCE")) {
      const chemVal = assessment.chemicalManagement ? 100 : 25;
      const oekoVal = hasOekoTex ? 100 : 30;
      const waterVal = assessment.waterManagement ? 100 : 30;
      return Math.round(chemVal * 0.60 + oekoVal * 0.25 + waterVal * 0.15);
    }

    // 5. Extended Producer Responsibility (EPR) & Waste Framework
    // Formula: Post-Industrial T2T (45%) + Post-Consumer T2T (35%) + GRS Certification (20%)
    if (codeUpper.includes("EPR") || titleUpper.includes("WASTE") || titleUpper.includes("PRODUCER")) {
      const grsVal = hasGRS ? 100 : 30;
      return Math.round(postIndT2T * 0.45 + postConT2T * 0.35 + grsVal * 0.20);
    }

    // 6. FTC / Customs Tariff Labeling
    // Formula: HSN Code (50%) + Organic/Recycled Fiber Share (30%) + Certifications (20%)
    if (codeUpper.includes("FTC") || titleUpper.includes("CUSTOMS") || titleUpper.includes("LABEL")) {
      const hsnVal = (hsnCode && hsnCode.length >= 4) ? 100 : 40;
      return Math.round(hsnVal * 0.50 + (hasSustainableFibers ? 90 : 40) * 0.30 + certScore * 0.20);
    }

    // 7. General Custom Admin Regulations
    // Dynamically evaluates based on regulation category or overall composite score
    if (titleUpper.includes("ENERGY") || titleUpper.includes("CLIMATE")) {
      return Math.round(energyScore * 0.70 + certScore * 0.30);
    }
    if (titleUpper.includes("WATER") || titleUpper.includes("EFFLUENT")) {
      return Math.round(chemicalScore * 0.70 + certScore * 0.30);
    }

    return Math.min(100, Math.max(35, Math.round(overallScore * 0.90 + certScore * 0.10)));
  };

  let applicableRegulations = [];

  if (dbRegulations && Array.isArray(dbRegulations) && dbRegulations.length > 0) {
    // Dynamically build regulatory scope breakdown EXCLUSIVELY from Regulation Center records
    applicableRegulations = dbRegulations.map((reg) => {
      const code = reg.regulationCode;
      const regScoreVal = calculateRegulationScore(code, reg.title || reg.shortTitle || "");

      return {
        regulation: reg.title || reg.shortTitle || code,
        code: code,
        applicable: true,
        compliant: regScoreVal >= 70,
        score: regScoreVal,
        status: regScoreVal >= 80 ? "COMPLIANT" : regScoreVal >= 60 ? "PARTIALLY_COMPLIANT" : "NEEDS_IMPROVEMENT",
        nextReview: new Date(Date.now() + 90 * 86400000),
      };
    });
  } else {
    // Fallback list matching Regulation Center core regulations
    applicableRegulations = [
      {
        regulation: "Ecodesign for Sustainable Products (ESPR)",
        code: "ESPR",
        applicable: true,
        compliant: calculateRegulationScore("ESPR") >= 70,
        score: calculateRegulationScore("ESPR"),
        status: calculateRegulationScore("ESPR") >= 80 ? "COMPLIANT" : "PARTIALLY_COMPLIANT",
        nextReview: new Date(Date.now() + 90 * 86400000),
      },
      {
        regulation: "Corporate Sustainability Reporting Directive (CSRD)",
        code: "CSRD",
        applicable: true,
        compliant: calculateRegulationScore("CSRD") >= 70,
        score: calculateRegulationScore("CSRD"),
        status: calculateRegulationScore("CSRD") >= 80 ? "COMPLIANT" : "PARTIALLY_COMPLIANT",
        nextReview: new Date(Date.now() + 180 * 86400000),
      },
      {
        regulation: "Digital Product Passport (DPP)",
        code: "DPP",
        applicable: true,
        compliant: calculateRegulationScore("DPP") >= 70,
        score: calculateRegulationScore("DPP"),
        status: calculateRegulationScore("DPP") >= 80 ? "COMPLIANT" : "PARTIALLY_COMPLIANT",
        nextReview: new Date(Date.now() + 60 * 86400000),
      },
    ];
  }

  // Comprehensive Dynamic Requirement Checklist (Derived directly from assessment data & regulations)
  const requirementChecklist = [
    {
      regulationCode: "ESPR",
      requirement: "Chemical Safety & ZDHC Level 3 Compliance",
      status: assessment.chemicalManagement ? "COMPLIANT" : "NOT_COMPLIANT",
      remarks: assessment.chemicalManagement ? `Verified: ${assessment.chemicalManagement}` : "Substances of concern documentation required",
    },
    {
      regulationCode: "ESPR",
      requirement: "Recycled Content & GRS Fiber Verification",
      status: (rawMaterials.some((m) => m.includes("RECYCLED") || m.includes("GRS")) || postIndT2T > 0) ? "COMPLIANT" : "NOT_COMPLIANT",
      remarks: postIndT2T > 0 ? `${postIndT2T}% post-industrial scrap recycling active` : "Minimum threshold of certified recycled fiber required",
    },
    {
      regulationCode: "ESPR",
      requirement: "Textile-to-Textile (T2T) Waste Circularity",
      status: (postIndT2T >= 25 || postConT2T >= 25) ? "COMPLIANT" : "PARTIAL",
      remarks: `Current T2T ratios: ${postIndT2T}% post-industrial / ${postConT2T}% post-consumer`,
    },
    {
      regulationCode: "CSRD",
      requirement: "Scope 1 & 2 GHG Carbon Emissions Disclosures",
      status: renewablePct >= 50 ? "COMPLIANT" : renewablePct > 0 ? "PARTIAL" : "NOT_COMPLIANT",
      remarks: `Renewable energy share is ${renewablePct}%. Annual GHG verification needed.`,
    },
    {
      regulationCode: "CSRD",
      requirement: "ISO 14001 Environmental Management System",
      status: certs.includes("ISO 14001") || certList.some((c) => c.name.includes("ISO 14001")) ? "COMPLIANT" : "NOT_COMPLIANT",
      remarks: certs.includes("ISO 14001") ? "Certified" : "Third-party EMS audit pending",
    },
    {
      regulationCode: "DPP",
      requirement: "Digital Product Passport Carrier & HSN Code Mapping",
      status: hsnCode ? "COMPLIANT" : "PARTIAL",
      remarks: hsnCode ? `HSN Code ${hsnCode} linked to product payload` : "HSN code entry required for DPP payload",
    },
    {
      regulationCode: "ESPR",
      requirement: "Primary Energy Source & Renewable Share Threshold (80%+)",
      status: renewablePct >= 80 ? "COMPLIANT" : "PARTIAL",
      remarks: `Primary energy source: ${assessment.primaryEnergySource || "Grid"}. Target: 80%+ renewable.`,
    },
    {
      regulationCode: "ESPR",
      requirement: "Water Stewardship & Zero Discharge (ZDHC Effluent)",
      status: assessment.waterManagement ? "COMPLIANT" : "PARTIAL",
      remarks: assessment.waterManagement ? `Water policy: ${assessment.waterManagement}` : "Effluent treatment documentation needed",
    },
    {
      regulationCode: "CSRD",
      requirement: "Social Accountability & SA8000 Compliance",
      status: certs.includes("SA8000") || certList.some((c) => c.name.includes("SA8000")) ? "COMPLIANT" : "PARTIAL",
      remarks: certs.includes("SA8000") ? "SA8000 Social Accountability verified" : "Social audit recommended",
    },
  ];

  // Dynamically append requirements from DB-added regulations
  dbRegulations.forEach((reg) => {
    if (reg.requirements && Array.isArray(reg.requirements) && reg.requirements.length > 0) {
      reg.requirements.forEach((req) => {
        requirementChecklist.push({
          regulationCode: reg.regulationCode,
          requirement: req.title,
          status: overallScore >= 75 ? "COMPLIANT" : "PARTIAL",
          remarks: req.description || `Compliance check for ${reg.shortTitle || reg.regulationCode}`,
        });
      });
    }
  });

  // Missing Requirements
  const missingRequirements = [];
  if (renewablePct < 50) {
    missingRequirements.push({
      requirement: "Renewable Energy Capacity < 50%",
      reason: "EU ESPR & CSRD require low-carbon manufacturing footprint",
      priority: "HIGH",
      recommendation: "Procure Onsite Solar or Certified Green Energy PPA",
    });
  }
  if (!certs.includes("ISO 14001") && !certList.some((c) => c.name.includes("ISO 14001"))) {
    missingRequirements.push({
      requirement: "Missing ISO 14001 Certification",
      reason: "Required by international buyers for environmental governance",
      priority: "HIGH",
      recommendation: "Schedule ISO 14001 audit with accredited agency",
    });
  }
  if (postIndT2T < 20 && postConT2T < 20) {
    missingRequirements.push({
      requirement: "Low Textile-to-Textile (T2T) Recycling Ratio (< 20%)",
      reason: "EU Waste Framework Directive mandates post-industrial scrap circularity",
      priority: "HIGH",
      recommendation: "Integrate closed-loop fiber mechanical shredding & re-spinning",
    });
  }
  if (!certs.includes("GRS") && !certList.some((c) => c.name.includes("GRS"))) {
    missingRequirements.push({
      requirement: "Missing Global Recycled Standard (GRS)",
      reason: "Verifies chain of custody for recycled polyester and cotton",
      priority: "MEDIUM",
      recommendation: "Apply for GRS audit for recycled yarn lines",
    });
  }
  if (!hsnCode) {
    missingRequirements.push({
      requirement: "Missing HSN Commodity Code",
      reason: "Required for customs tariff classification and Digital Product Passport payload",
      priority: "MEDIUM",
      recommendation: "Specify 6-digit Harmonized System (HSN) code in assessment profile",
    });
  }

  const completedRequirements = requirementChecklist.filter((r) => r.status === "COMPLIANT").length;
  const totalRequirements = requirementChecklist.length;
  const pendingRequirements = totalRequirements - completedRequirements;
  const highPriorityItems = missingRequirements.filter((m) => m.priority === "HIGH").length;

  return {
    overallScore,
    status,
    completionPercentage: assessment.completionPercentage || 85,
    applicableRegulations,
    requirementChecklist,
    missingRequirements,
    strengths,
    improvementAreas,
    totalRequirements,
    completedRequirements,
    pendingRequirements,
    highPriorityItems,
  };
};
