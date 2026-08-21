import re
from typing import Dict, Any


class RouterAgent:
    """
    Intent Router — examines incoming user message and selects the most
    appropriate specialist agent to handle it.

    Routing priority order (highest → lowest):
      1. ActionPlanAgent  — task/milestone/roadmap questions
      2. LCAAgent         — carbon/energy/water/lifecycle questions
      3. PassportAgent    — DPP/QR/traceability questions
      4. RegulationAgent  — specific regulation/law/directive questions
      5. ComplianceAgent  — company compliance score / assessment questions
      6. KnowledgeAgent   — general sustainability education (default)
    """

    # ── Intent keyword banks ────────────────────────────────────────────
    ACTION_PLAN_KEYWORDS = [
        "task", "todo", "to-do", "action plan", "pending", "milestone",
        "priority", "week", "roadmap", "90 day", "90-day", "checklist",
        "complete task", "my tasks", "what should i do", "next step",
        "overdue", "in progress", "progress", "due date",
    ]

    LCA_KEYWORDS = [
        "lca", "life cycle", "lifecycle", "carbon footprint", "carbon emission",
        "co2", "co₂", "reduce carbon", "kg co2e", "water footprint",
        "energy consumption", "energy use", "waste generation", "environmental impact",
        "impact rating", "iso 14040", "iso 14044", "cradle", "functional unit",
        "global warming potential", "gwp", "scope 1", "scope 2", "scope 3",
        "my product impact", "my carbon",
    ]

    PASSPORT_KEYWORDS = [
        "passport", "dpp", "digital product passport", "qr code", "qr scan",
        "batch number", "traceability", "product identity", "gtin", "sku",
        "public passport", "passport number", "scan passport", "passport data",
        "recyclable", "repairable", "circularity", "recycled content",
        "upcycled", "upcycling", "end of life", "take-back", "repair service",
        "material composition", "fiber content", "product origin",
    ]

    REGULATION_KEYWORDS = [
        "espr", "csrd", "ftc", "epr", "gots", "oeko-tex", "oekotex",
        "regulation", "law", "directive", "legal", "mandate", "legislation",
        "eu textile", "uk epr", "extended producer", "ecodesign",
        "regulatory", "comply with", "compliance requirement", "what does",
        "what is required", "when does", "deadline", "penalty", "fine",
        "which regulation", "what regulation", "bluesign", "fair trade",
        "eu taxonomy", "reach", "restricted substance", "chemical",
        "textile label", "labeling requirement", "16 cfr",
        # PPWR — EU Packaging and Packaging Waste Regulation
        "ppwr", "packaging waste", "packaging regulation", "packaging directive",
        "eu packaging", "single use plastic", "sup directive",
        # Additional regulatory terms
        "due diligence", "supply chain due diligence", "lksg", "corporate sustainability",
        "scope 1 reporting", "scope 2 reporting", "scope 3 reporting",
        "mandatory disclosure", "esg mandatory", "non-financial reporting",
    ]

    COMPLIANCE_KEYWORDS = [
        "compliance", "score", "assessment", "my compliance", "my score",
        "why is my score", "apply to my company", "my company", "how do i improve",
        "improve my compliance", "compliance dashboard", "missing requirement",
        "what am i missing", "gap", "strength", "weakness", "my assessment",
        "regulation applies", "applicable", "overall score",
    ]

    def route(self, question: str, user_role: str = "NORMAL") -> str:
        q = question.lower().strip()

        # ── 1. Action Plan ───────────────────────────────────────────────
        if any(kw in q for kw in self.ACTION_PLAN_KEYWORDS):
            return "ActionPlanAgent"

        # ── 2. LCA ──────────────────────────────────────────────────────
        if any(kw in q for kw in self.LCA_KEYWORDS):
            return "LCAAgent"

        # ── 3. Digital Product Passport ──────────────────────────────────
        if any(kw in q for kw in self.PASSPORT_KEYWORDS):
            return "PassportAgent"

        # ── 4. Regulations ───────────────────────────────────────────────
        if any(kw in q for kw in self.REGULATION_KEYWORDS):
            return "RegulationAgent"

        # ── 5. Compliance / Company Assessment ───────────────────────────
        if any(kw in q for kw in self.COMPLIANCE_KEYWORDS):
            # Only route to ComplianceAgent for COMPANY/ADMIN users
            if user_role in ["COMPANY", "ADMIN"]:
                return "ComplianceAgent"
            # NORMAL users asking about compliance → explain regulations instead
            return "RegulationAgent"

        # ── 6. Default: General Knowledge ────────────────────────────────
        return "KnowledgeAgent"


router_agent = RouterAgent()
