// ─────────────────────────────────────────────────
//  src/modules/actionPlan/generator/priorityRules.js
//  Priority assignment engine for Action Plan Tasks
// ─────────────────────────────────────────────────

export const assignPriority = (code, defaultSeverity = "MEDIUM") => {
  const highPriorityCodes = [
    "PREPARE_ESG_REPORT",
    "CONDUCT_CARBON_ASSESSMENT",
    "OBTAIN_CERTIFICATIONS",
    "MISSING_ESG_REPORT",
    "MISSING_CARBON_REPORT",
    "MISSING_CERTIFICATIONS",
  ];

  const mediumPriorityCodes = [
    "IMPLEMENT_TRACEABILITY",
    "INCREASE_RENEWABLE_ENERGY",
    "IMPLEMENT_DPP",
    "MISSING_TRACEABILITY",
    "LOW_RENEWABLE_ENERGY",
    "MISSING_DPP",
    "RECOM_IMPLEMENT_DPP",
    "RECOM_SUPPLY_CHAIN_TRACEABILITY",
  ];

  if (highPriorityCodes.includes(code) || defaultSeverity === "HIGH") {
    return "HIGH";
  }

  if (mediumPriorityCodes.includes(code) || defaultSeverity === "MEDIUM") {
    return "MEDIUM";
  }

  return "LOW";
};
