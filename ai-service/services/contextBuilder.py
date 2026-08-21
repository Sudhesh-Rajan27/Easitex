import httpx
import logging
from typing import Optional
from utils.config import settings

logger = logging.getLogger(__name__)


class ContextBuilder:
    """
    Retrieves and summarizes company compliance context from the Express backend.
    Fetches: Assessment, Compliance Dashboard, Action Plan, LCA Reports, DPP Passports.
    Builds one structured prompt-ready context string for AI agents.
    """

    async def get_company_context_summary(
        self,
        user_id: str,
        role: str,
        auth_token: Optional[str] = None,
    ) -> Optional[str]:

        # NORMAL users cannot access company context
        if role not in ["COMPANY", "ADMIN"]:
            return None

        if not user_id or user_id == "anonymous":
            return None

        headers = {}
        if auth_token:
            headers["Authorization"] = f"Bearer {auth_token}"

        assessment   = None
        dashboard    = None
        action_plan  = None
        lca          = None
        dpp          = None

        async with httpx.AsyncClient(timeout=6.0) as client:

            # ── 1. Assessment ────────────────────────────────────────────
            try:
                res = await client.get(
                    f"{settings.EXPRESS_API_BASE}/assessment/me", headers=headers
                )
                if res.status_code == 200:
                    assessment = res.json().get("data")
            except Exception as e:
                logger.debug(f"Assessment fetch error: {e}")

            # ── 2. Compliance Dashboard ──────────────────────────────────
            try:
                res = await client.get(
                    f"{settings.EXPRESS_API_BASE}/dashboard", headers=headers
                )
                if res.status_code == 200:
                    dashboard = res.json().get("data")
            except Exception as e:
                logger.debug(f"Dashboard fetch error: {e}")

            # ── 3. Action Plan ───────────────────────────────────────────
            try:
                res = await client.get(
                    f"{settings.EXPRESS_API_BASE}/action-plan", headers=headers
                )
                if res.status_code == 200:
                    action_plan = res.json().get("data")
            except Exception as e:
                logger.debug(f"Action plan fetch error: {e}")

            # ── 4. LCA Reports (most recent) ─────────────────────────────
            try:
                res = await client.get(
                    f"{settings.EXPRESS_API_BASE}/lca", headers=headers
                )
                if res.status_code == 200:
                    lca_list = res.json().get("data", [])
                    if lca_list:
                        lca = lca_list[0]  # Most recently created
            except Exception as e:
                logger.debug(f"LCA fetch error: {e}")

            # ── 5. DPP Passports (most recent) ───────────────────────────
            try:
                res = await client.get(
                    f"{settings.EXPRESS_API_BASE}/dpp", headers=headers
                )
                if res.status_code == 200:
                    dpp_list = res.json().get("data", [])
                    if dpp_list:
                        dpp = dpp_list[0]  # Most recently created
            except Exception as e:
                logger.debug(f"DPP fetch error: {e}")

        # If nothing at all was fetched, return a minimal notice
        if not assessment and not dashboard:
            return "Company profile: Assessment not yet completed. Please complete the Compliance Assessment to unlock company-specific AI guidance."

        summary_parts = []

        # ── Assessment Block ─────────────────────────────────────────────
        if assessment:
            summary_parts.append(
                f"Company: {assessment.get('companyName', 'N/A')} "
                f"({assessment.get('industry', 'N/A')})"
            )
            summary_parts.append(
                f"Headquarters: {assessment.get('headquarters', 'N/A')} | "
                f"Employees: {assessment.get('employeeCount', 'N/A')} | "
                f"Revenue: {assessment.get('annualRevenue', 'N/A')}"
            )
            certs = ", ".join(assessment.get("certifications", [])) or "None"
            summary_parts.append(f"Certifications held: {certs}")
            processes = ", ".join(assessment.get("manufacturingProcesses", [])) or "Not specified"
            summary_parts.append(f"Manufacturing processes: {processes}")

        # ── Dashboard Block ──────────────────────────────────────────────
        if dashboard:
            # Correct field: overallScore (not overallCompliance)
            score = dashboard.get("overallScore") or dashboard.get("overallCompliance", "N/A")
            completion = dashboard.get("completionPercentage", "N/A")
            summary_parts.append(
                f"Overall Compliance Score: {score}% | Completion: {completion}%"
            )

            # Applicable regulations
            regs_raw = dashboard.get("applicableRegulations", [])
            reg_names = []
            for r in regs_raw:
                if isinstance(r, dict):
                    reg_names.append(r.get("code") or r.get("name") or str(r))
                elif isinstance(r, str):
                    reg_names.append(r)
            regs = ", ".join(reg_names) or "None identified"
            summary_parts.append(f"Applicable regulations: {regs}")

            # Missing requirements count
            checklist = dashboard.get("requirementChecklist", [])
            missing = [r for r in checklist if r.get("status") in ["NOT_MET", "MISSING"]]
            if checklist:
                summary_parts.append(
                    f"Requirements: {len(checklist) - len(missing)}/{len(checklist)} met "
                    f"({len(missing)} missing)"
                )

        # ── Action Plan Block ────────────────────────────────────────────
        if action_plan:
            progress = action_plan.get("overallProgress", 0)
            status = action_plan.get("status", "N/A")
            summary_parts.append(
                f"Action Plan: {progress}% complete (Status: {status})"
            )
            # Count pending tasks across all milestones
            milestones = action_plan.get("milestones", [])
            total_tasks = 0
            pending_tasks = 0
            for m in milestones:
                tasks = m.get("tasks", [])
                total_tasks += len(tasks)
                pending_tasks += sum(
                    1 for t in tasks
                    if t.get("status") in ["TODO", "IN_PROGRESS", "PENDING"]
                )
            if total_tasks > 0:
                summary_parts.append(
                    f"Action tasks: {total_tasks - pending_tasks}/{total_tasks} completed "
                    f"({pending_tasks} pending)"
                )

        # ── LCA Block ────────────────────────────────────────────────────
        if lca:
            # Correct field: carbonFootprint (not carbonEmissionKgCO2e)
            product = lca.get("productName", "N/A")
            carbon = lca.get("carbonFootprint") or lca.get("carbonEmissionKgCO2e", "N/A")
            water = lca.get("waterFootprint") or lca.get("waterUsageLiters", "N/A")
            energy = lca.get("energyConsumption") or lca.get("energyKWh", "N/A")
            impact = lca.get("impactRating") or lca.get("totalImpactScore", "N/A")
            summary_parts.append(
                f"Latest LCA Report: {product} | Carbon: {carbon} kg CO₂e | "
                f"Water: {water} L | Energy: {energy} kWh | Impact Rating: {impact}"
            )

        # ── DPP Block ────────────────────────────────────────────────────
        if dpp:
            # Correct fields: passportNumber, productName, status (not passportId / passportData)
            passport_num = dpp.get("passportNumber") or dpp.get("passportId", "N/A")
            product_name = dpp.get("productName", "N/A")
            dpp_status = dpp.get("status", "N/A")
            compliance_status = dpp.get("complianceStatus", "N/A")
            batch = dpp.get("batchNumber", "N/A")
            summary_parts.append(
                f"Latest Digital Product Passport: #{passport_num} | "
                f"Product: {product_name} | Status: {dpp_status} | "
                f"Compliance: {compliance_status} | Batch: {batch}"
            )

        return "\n".join(summary_parts)


context_builder = ContextBuilder()
