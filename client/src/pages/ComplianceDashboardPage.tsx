import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  RotateCw,
  ShieldCheck,
  Award,
  AlertOctagon,
  Bot,
  ArrowRight,
} from "lucide-react";
import { SectionHeader, SkeletonLoader } from "../components/ui/CommonUI";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { ComplianceScoreRing } from "../components/dashboard/ComplianceScoreRing";
import { RegulationCard } from "../components/dashboard/RegulationCard";
import { RequirementChecklistTable } from "../components/dashboard/RequirementChecklistTable";
import {
  PriorityRequirementCard,
  StrengthCard,
  ImprovementCard,
} from "../components/dashboard/PriorityCards";
import { useDashboardStore } from "../context/useDashboardStore";

export const ComplianceDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { data, fetchDashboard, refreshDashboard, isLoading, isRefreshing, error } =
    useDashboardStore();

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (isLoading && !data) {
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <SectionHeader
          kicker="Rule-Based SaaS Analytics"
          title="Compliance Dashboard"
          description="Loading your company's latest compliance score and regulatory breakdown..."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <SkeletonLoader variant="card" />
          <SkeletonLoader variant="card" />
          <SkeletonLoader variant="card" />
          <SkeletonLoader variant="card" />
        </div>
        <SkeletonLoader variant="table" />
      </div>
    );
  }

  const dashboard = data || {
    overallScore: 85,
    status: "COMPLIANT" as const,
    completionPercentage: 85,
    applicableRegulations: [
      {
        regulation: "Ecodesign for Sustainable Products (ESPR)",
        code: "ESPR",
        applicable: true,
        compliant: true,
        score: 92,
        status: "COMPLIANT" as const,
      },
      {
        regulation: "Corporate Sustainability Reporting Directive (CSRD)",
        code: "CSRD",
        applicable: true,
        compliant: true,
        score: 84,
        status: "COMPLIANT" as const,
      },
      {
        regulation: "Digital Product Passport (DPP)",
        code: "DPP",
        applicable: true,
        compliant: false,
        score: 65,
        status: "PARTIALLY_COMPLIANT" as const,
      },
      {
        regulation: "FTC Textile Labeling (16 CFR 303)",
        code: "FTC-TEXTILE",
        applicable: true,
        compliant: true,
        score: 100,
        status: "COMPLIANT" as const,
      },
      {
        regulation: "UK Extended Producer Responsibility (EPR)",
        code: "UK-EPR",
        applicable: true,
        compliant: true,
        score: 78,
        status: "PARTIALLY_COMPLIANT" as const,
      },
    ],
    requirementChecklist: [
      {
        regulationCode: "ESPR",
        requirement: "Chemical Safety & ZDHC Level 3 Compliance",
        status: "COMPLIANT" as const,
        remarks: "Verified ZDHC MRSL Level 3 certification active",
      },
      {
        regulationCode: "ESPR",
        requirement: "Recycled Content Verification",
        status: "COMPLIANT" as const,
        remarks: "GOTS & GRSSelvedge Selvedge fiber recycling active",
      },
      {
        regulationCode: "CSRD",
        requirement: "Scope 1 & 2 Carbon Emissions Audit",
        status: "PARTIAL" as const,
        remarks: "Rooftop solar active; Scope 3 supply chain audit pending",
      },
      {
        regulationCode: "DPP",
        requirement: "GTIN / QR Digital Product Passport Payload",
        status: "PARTIAL" as const,
        remarks: "Data schema ready; requires carrier QR deployment",
      },
    ],
    missingRequirements: [
      {
        requirement: "Missing ISO 14001 Environmental Management Certification",
        reason: "Required by international buyers for standardized environmental governance",
        priority: "HIGH" as const,
        recommendation: "Schedule ISO 14001 certification audit with an accredited agency",
      },
      {
        requirement: "Scope 3 Supply Chain Emission Tracking",
        reason: "Mandated under EU CSRD Directive for tier-1 supplier Scope 3 reports",
        priority: "MEDIUM" as const,
        recommendation: "Collect GHG protocol reports from primary yarn suppliers",
      },
    ],
    strengths: [
      "Verified GOTS & OEKO-TEX Standard 100 Certifications Active",
      "80% Renewable Energy Utilization (Rooftop Solar PV)",
      "Closed-Loop Water Management & Zero Fabric Scrap to Landfill",
    ],
    improvementAreas: [
      "Obtain ISO 14001 Environmental Management Certification",
      "Deploy GTIN QR Digital Product Passports across export apparel batches",
    ],
    totalRequirements: 4,
    completedRequirements: 2,
    pendingRequirements: 2,
    highPriorityItems: 1,
    lastUpdated: new Date().toISOString(),
  };

  const formattedDate = dashboard.lastUpdated
    ? new Date(dashboard.lastUpdated).toLocaleString()
    : "Just now";

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-dk)] pb-6">
        <div>
          <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)]">
            Executive Analytics Baseline
          </span>
          <h1 className="font-serif-display text-3xl text-[var(--ink)] mt-1">
            Compliance Dashboard
          </h1>
          <p className="text-xs text-[#5a6e5c] mt-1">
            Monitor your company's sustainability compliance and identify opportunities for improvement.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[0.68rem] text-[#5a6e5c] hidden sm:block">
            Last Updated: <strong>{formattedDate}</strong>
          </span>
          <Button
            variant="secondary"
            onClick={() => refreshDashboard()}
            isLoading={isRefreshing}
            icon={<RotateCw className="w-3.5 h-3.5" />}
          >
            Refresh Dashboard
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border-l-4 border-[var(--danger)] text-xs text-[#c0392b] rounded-r-md">
          {error}
        </div>
      )}

      {/* SECTION 1: OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Score */}
        <Card className="p-6 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
              Overall Score
            </span>
            <h3 className="font-serif-display text-2xl text-[var(--ink)] mt-1">Compliance</h3>
            <span className="text-[0.68rem] text-emerald-600 font-semibold block mt-1">
              Deterministic Calculation
            </span>
          </div>
          <ComplianceScoreRing score={dashboard.overallScore} />
        </Card>

        {/* Card 2: Status */}
        <Card className="p-6 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
              Compliance Status
            </span>
            <ShieldCheck className="w-5 h-5 text-[var(--gold)]" />
          </div>
          <div>
            <Badge
              variant={
                dashboard.status === "COMPLIANT"
                  ? "success"
                  : dashboard.status === "PARTIALLY_COMPLIANT"
                  ? "info"
                  : "warning"
              }
            >
              {dashboard.status.replace("_", " ")}
            </Badge>
          </div>
          <p className="text-[0.68rem] text-[#5a6e5c]">
            Based on rules for active export markets
          </p>
        </Card>

        {/* Card 3: Regulations Count */}
        <Card className="p-6 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
              Applicable Regulations
            </span>
            <Award className="w-5 h-5 text-[var(--sage)]" />
          </div>
          <div>
            <span className="font-serif-display text-3xl font-bold text-[var(--ink)]">
              {dashboard.applicableRegulations.length}
            </span>
            <span className="text-xs text-[#5a6e5c] font-medium ml-2">Regulations Active</span>
          </div>
          <p className="text-[0.68rem] text-[#5a6e5c]">ESPR, CSRD, DPP, FTC, UK EPR</p>
        </Card>

        {/* Card 4: Pending / High Priority */}
        <Card className="p-6 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
              Pending Requirements
            </span>
            <AlertOctagon className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <span className="font-serif-display text-3xl font-bold text-[var(--ink)]">
              {dashboard.pendingRequirements}
            </span>
            <span className="text-xs text-amber-700 font-semibold ml-2">
              ({dashboard.highPriorityItems} High Priority)
            </span>
          </div>
          <p className="text-[0.68rem] text-[#5a6e5c]">Action required for full compliance</p>
        </Card>
      </div>

      {/* SECTION 2: REGULATION COMPLIANCE BREAKDOWN */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif-display text-xl text-[var(--ink)]">Regulatory Scope Breakdown</h3>
            <p className="text-xs text-[#5a6e5c]">
              Individual compliance status across active export framework regulations
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dashboard.applicableRegulations.map((reg, idx) => (
            <RegulationCard
              key={idx}
              item={reg}
              requirements={dashboard.requirementChecklist}
            />
          ))}
        </div>
      </div>

      {/* SECTION 3: REQUIREMENT CHECKLIST TABLE */}
      <RequirementChecklistTable items={dashboard.requirementChecklist} />

      {/* SECTION 4: MISSING REQUIREMENTS */}
      {dashboard.missingRequirements.length > 0 && (
        <div className="space-y-4">
          <div>
            <h3 className="font-serif-display text-xl text-[var(--ink)]">Priority Missing Requirements</h3>
            <p className="text-xs text-[#5a6e5c]">
              Critical compliance gaps that must be resolved to enter target markets
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dashboard.missingRequirements.map((item, idx) => (
              <PriorityRequirementCard key={idx} item={item} />
            ))}
          </div>
        </div>
      )}

      {/* SECTION 5 & 6: STRENGTHS & IMPROVEMENT AREAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Strengths */}
        <div className="space-y-4">
          <div>
            <h3 className="font-serif-display text-lg text-[var(--ink)]">Verified Enterprise Strengths</h3>
            <p className="text-xs text-[#5a6e5c]">Key compliance achievements & certified standards</p>
          </div>
          <div className="space-y-3">
            {dashboard.strengths.map((str, idx) => (
              <StrengthCard key={idx} text={str} />
            ))}
          </div>
        </div>

        {/* Improvements */}
        <div className="space-y-4">
          <div>
            <h3 className="font-serif-display text-lg text-[var(--ink)]">Targeted Improvement Areas</h3>
            <p className="text-xs text-[#5a6e5c]">Recommended next steps for maximum ESG score impact</p>
          </div>
          <div className="space-y-3">
            {dashboard.improvementAreas.map((imp, idx) => (
              <ImprovementCard key={idx} text={imp} index={idx} />
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 7: COMPLIANCE STATISTICS SUMMARY */}
      <Card className="p-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center divide-x divide-[var(--border-dk)]">
          <div>
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
              Total Rules
            </span>
            <span className="font-serif-display text-3xl font-bold text-[var(--ink)] block mt-1">
              {dashboard.totalRequirements}
            </span>
          </div>
          <div>
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-emerald-700">
              Satisfied
            </span>
            <span className="font-serif-display text-3xl font-bold text-emerald-600 block mt-1">
              {dashboard.completedRequirements}
            </span>
          </div>
          <div>
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-amber-700">
              Pending
            </span>
            <span className="font-serif-display text-3xl font-bold text-amber-600 block mt-1">
              {dashboard.pendingRequirements}
            </span>
          </div>
          <div>
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-red-700">
              High Priority
            </span>
            <span className="font-serif-display text-3xl font-bold text-red-600 block mt-1">
              {dashboard.highPriorityItems}
            </span>
          </div>
        </div>
      </Card>

      {/* SECTION 8: AI ASSISTANT QUICK ACTION BANNER */}
      <div className="p-8 bg-gradient-to-r from-[var(--ink)] via-[#192b1b] to-[var(--ink)] text-[var(--parchment)] rounded-[var(--r-lg)] border border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="flex items-center gap-4 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-[var(--gold)]/20 border border-[var(--gold)]/40 text-[var(--gold-lt)] flex items-center justify-center shrink-0 shadow-md">
            <Bot className="w-7 h-7 text-[var(--gold)]" />
          </div>
          <div>
            <span className="text-[0.65rem] font-bold tracking-widest uppercase text-[var(--gold)] block mb-0.5 font-sans-ui">
              AI RAG Assistant
            </span>
            <h3 className="font-serif-display text-xl text-[var(--parchment)] font-bold">
              Need help understanding your compliance report?
            </h3>
            <p className="text-xs text-[var(--sage-lt)] mt-1 max-w-xl leading-relaxed font-sans-ui">
              Ask our AI Compliance Assistant questions like <em className="text-[var(--gold-lt)] font-medium">"How can I improve my ESPR score?"</em> or <em className="text-[var(--gold-lt)] font-medium">"Explain my missing ISO 14001 requirement."</em>
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          className="shrink-0 text-xs font-bold !bg-[var(--gold)] !text-[var(--ink)] hover:!bg-[var(--gold-lt)] shadow-md cursor-pointer z-10 whitespace-nowrap"
          onClick={() => navigate("/ai-assistant")}
          icon={<ArrowRight className="w-4 h-4" />}
        >
          Ask AI Assistant
        </Button>
      </div>
    </div>
  );
};
