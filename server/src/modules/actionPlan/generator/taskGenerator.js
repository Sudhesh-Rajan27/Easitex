// ─────────────────────────────────────────────────
//  src/modules/actionPlan/generator/taskGenerator.js
//  Rule engine transforming dashboard findings into tasks
// ─────────────────────────────────────────────────

import { assignPriority } from "./priorityRules.js";

/**
 * Mapping table from finding codes to task details
 */
const TASK_MAPPINGS = {
  MISSING_ESG_REPORT: {
    code: "PREPARE_ESG_REPORT",
    title: "Prepare & Publish ESG Report",
    description: "Draft, audit, and publish the organization's Environmental, Social, and Governance (ESG) disclosures.",
    category: "Reporting",
    estimatedDays: 15,
  },
  MISSING_CARBON_REPORT: {
    code: "CONDUCT_CARBON_ASSESSMENT",
    title: "Conduct Carbon Footprint Assessment",
    description: "Calculate Scope 1, 2 & 3 greenhouse gas emissions and compile a certified carbon footprint report.",
    category: "Reporting",
    estimatedDays: 20,
  },
  MISSING_TRACEABILITY: {
    code: "IMPLEMENT_TRACEABILITY",
    title: "Implement Supply Chain Traceability",
    description: "Deploy tier-1 to tier-N supplier mapping and digital chain-of-custody material tracking.",
    category: "Supply Chain",
    estimatedDays: 30,
  },
  LOW_RENEWABLE_ENERGY: {
    code: "INCREASE_RENEWABLE_ENERGY",
    title: "Increase Renewable Energy Usage",
    description: "Procure renewable energy certificates (I-RECs) and install rooftop solar capacity to meet thresholds.",
    category: "Energy",
    estimatedDays: 25,
  },
  MISSING_CERTIFICATIONS: {
    code: "OBTAIN_CERTIFICATIONS",
    title: "Obtain Required Industry Certifications",
    description: "Prepare documentation and schedule audits for missing industry certifications (e.g. GOTS, OEKO-TEX, GRS).",
    category: "Certifications",
    estimatedDays: 25,
  },
  MISSING_DPP: {
    code: "IMPLEMENT_DPP",
    title: "Implement Digital Product Passport (DPP)",
    description: "Establish DPP data architecture and QR code product tagging in compliance with EU ESPR mandates.",
    category: "Digital",
    estimatedDays: 30,
  },

  // Recommendations Mappings
  RECOM_WATER_RECYCLING: {
    code: "IMPLEMENT_WATER_RECYCLING",
    title: "Implement Water Recycling System",
    description: "Install effluent treatment and closed-loop water recovery units to reduce freshwater extraction.",
    category: "Water",
    estimatedDays: 20,
  },
  RECOM_WASTE_RECYCLING: {
    code: "IMPROVE_WASTE_RECYCLING",
    title: "Improve Waste Recycling Practices",
    description: "Establish fabric waste segregation and partnership with textile upcycling facilities.",
    category: "Waste",
    estimatedDays: 15,
  },
  RECOM_IMPLEMENT_DPP: {
    code: "IMPLEMENT_DPP",
    title: "Implement Digital Product Passport (DPP)",
    description: "Establish DPP data architecture and QR code product tagging in compliance with EU ESPR mandates.",
    category: "Digital",
    estimatedDays: 30,
  },
  RECOM_SUPPLY_CHAIN_TRACEABILITY: {
    code: "IMPLEMENT_TRACEABILITY",
    title: "Implement Supply Chain Traceability",
    description: "Deploy tier-1 to tier-N supplier mapping and digital chain-of-custody material tracking.",
    category: "Supply Chain",
    estimatedDays: 30,
  },
  RECOM_RENEWABLE_ENERGY_TARGET: {
    code: "INCREASE_RENEWABLE_ENERGY",
    title: "Increase Renewable Energy Reliance (Target 50%+)",
    description: "Sign renewable power purchase agreements (PPAs) to achieve 50%+ clean energy reliance.",
    category: "Energy",
    estimatedDays: 25,
  },
  RECOM_ADOPT_ERP: {
    code: "ADOPT_ERP",
    title: "Adopt Enterprise Resource Planning (ERP)",
    description: "Deploy ERP software to centralize material usage, inventory, and ESG data tracking.",
    category: "Digital",
    estimatedDays: 25,
  },
};

/**
 * Generates an array of unassigned task objects from dashboard findings.
 *
 * @param {Array<object>} missingRequirements
 * @param {Array<object>} recommendations
 * @returns {Array<object>} Generated tasks list
 */
export const generateTasksFromFindings = (missingRequirements = [], recommendations = []) => {
  const tasksMap = new Map();

  const addFinding = (finding) => {
    const codeKey = finding.code;
    const mapping = TASK_MAPPINGS[codeKey];

    if (mapping && !tasksMap.has(mapping.code)) {
      const priority = assignPriority(mapping.code, finding.severity);
      tasksMap.set(mapping.code, {
        code: mapping.code,
        title: mapping.title,
        description: mapping.description,
        category: mapping.category,
        priority: priority,
        estimatedDays: mapping.estimatedDays,
        status: "PENDING",
      });
    }
  };

  missingRequirements.forEach(addFinding);
  recommendations.forEach(addFinding);

  // If no findings (e.g. 100% compliant company), generate maintenance task
  if (tasksMap.size === 0) {
    tasksMap.set("MAINTAIN_COMPLIANCE", {
      code: "MAINTAIN_COMPLIANCE",
      title: "Annual Compliance Audit & Review",
      description: "Perform routine annual sustainability review to maintain zero-gap compliance status.",
      category: "Reporting",
      priority: "LOW",
      estimatedDays: 10,
      status: "PENDING",
    });
  }

  return Array.from(tasksMap.values());
};
