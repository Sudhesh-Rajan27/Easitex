/**
 * Deterministic Task Generator Engine for EasiTex 90-Day Action Plan.
 * Converts Compliance Dashboard missing requirements & improvement areas into rule-based tasks.
 * No AI is used here.
 */

export const generateTasksFromDashboard = (dashboard) => {
  const missingRequirements = dashboard.missingRequirements || [];
  const improvementAreas = dashboard.improvementAreas || [];
  const tasks = [];

  let taskIdCount = 1;

  // 1. Process Missing Requirements
  missingRequirements.forEach((missing) => {
    let category = "Environmental";
    let dueDay = 20;
    let priority = missing.priority || "HIGH";
    let relatedReg = "ESPR";

    const reqText = (missing.requirement || "").toUpperCase();

    if (reqText.includes("CERTIFICATION") || reqText.includes("GOTS") || reqText.includes("ISO")) {
      category = "Certification";
      dueDay = priority === "HIGH" ? 15 : 45;
    } else if (reqText.includes("ENERGY") || reqText.includes("SOLAR") || reqText.includes("RENEWABLE")) {
      category = "Energy";
      dueDay = 25;
      relatedReg = "CSRD";
    } else if (reqText.includes("WATER") || reqText.includes("EFFLUENT")) {
      category = "Water";
      dueDay = 35;
    } else if (reqText.includes("SUPPLIER") || reqText.includes("TRACEABILITY")) {
      category = "Supplier";
      dueDay = 50;
      relatedReg = "CSRD";
    } else if (reqText.includes("PASSPORT") || reqText.includes("DPP") || reqText.includes("QR")) {
      category = "Traceability";
      dueDay = 75;
      relatedReg = "DPP";
    }

    tasks.push({
      taskId: `TASK-${String(taskIdCount++).padStart(3, "0")}`,
      title: `Resolve: ${missing.requirement}`,
      description: missing.recommendation || missing.reason,
      category,
      priority,
      status: "PENDING",
      dueDay,
      estimatedHours: priority === "HIGH" ? 16 : 8,
      relatedRegulation: relatedReg,
      relatedRequirement: missing.requirement,
      completedAt: null,
      updatedBy: null,
    });
  });

  // 2. Default Mandatory Core Tasks if list is short
  if (tasks.length < 5) {
    tasks.push({
      taskId: `TASK-${String(taskIdCount++).padStart(3, "0")}`,
      title: "Begin GOTS / OEKO-TEX Certification Recertification Audit",
      description: "Submit updated chemical inventory for ZDHC level 3 compliance.",
      category: "Certification",
      priority: "HIGH",
      status: "PENDING",
      dueDay: 10,
      estimatedHours: 12,
      relatedRegulation: "ESPR",
      relatedRequirement: "Chemical Safety & ZDHC Compliance",
      completedAt: null,
      updatedBy: null,
    });

    tasks.push({
      taskId: `TASK-${String(taskIdCount++).padStart(3, "0")}`,
      title: "Document Supplier Tier-1 Carbon & Material Traceability",
      description: "Gather GHG protocol disclosures from yarn spinning mills.",
      category: "Supplier",
      priority: "MEDIUM",
      status: "PENDING",
      dueDay: 40,
      estimatedHours: 16,
      relatedRegulation: "CSRD",
      relatedRequirement: "Scope 1 & 2 Emissions Disclosures",
      completedAt: null,
      updatedBy: null,
    });

    tasks.push({
      taskId: `TASK-${String(taskIdCount++).padStart(3, "0")}`,
      title: "Deploy Digital Product Passport (DPP) QR Carriers",
      description: "Attach GTIN payload QR codes to finished exported apparel batches.",
      category: "Traceability",
      priority: "MEDIUM",
      status: "PENDING",
      dueDay: 70,
      estimatedHours: 20,
      relatedRegulation: "DPP",
      relatedRequirement: "GTIN / QR Digital Carrier Deployment",
      completedAt: null,
      updatedBy: null,
    });
  }

  // 3. Group Tasks into 3 Milestones
  const days1to30 = tasks.filter((t) => t.dueDay <= 30);
  const days31to60 = tasks.filter((t) => t.dueDay > 30 && t.dueDay <= 60);
  const days61to90 = tasks.filter((t) => t.dueDay > 60);

  return [
    {
      milestoneId: "M1",
      title: "Phase 1: Immediate Gaps & Quick Wins",
      description: "High priority certification and energy compliance actions for Days 1–30.",
      timeframe: "Days 1–30",
      tasks: days1to30,
    },
    {
      milestoneId: "M2",
      title: "Phase 2: Governance & Supply Chain Integration",
      description: "Environmental management standards and supplier traceability for Days 31–60.",
      timeframe: "Days 31–60",
      tasks: days31to60,
    },
    {
      milestoneId: "M3",
      title: "Phase 3: Digital Product Passports & Full Compliance",
      description: "DPP carrier deployment and final market readiness verification for Days 61–90.",
      timeframe: "Days 61–90",
      tasks: days61to90,
    },
  ];
};
