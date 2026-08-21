import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Globe } from "lucide-react";
import { RegulationStatusBadge } from "./RegulationStatusBadge";
import type { Regulation } from "../../services/regulationService";

interface RegulationHeaderProps {
  regulation: Regulation;
}

export const RegulationHeader: React.FC<RegulationHeaderProps> = ({
  regulation,
}) => {
  const navigate = useNavigate();

  const displayJurisdiction =
    regulation.jurisdiction === "GLOBAL" ? "Global Scope" : `${regulation.jurisdiction} Jurisdiction`;
  
  const displayType = regulation.regulationType.replace(/_/g, " ");

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 space-y-4">
      {/* Back button */}
      <button
        onClick={() => navigate("/regulations")}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5a6e5c] hover:text-[var(--ink)] transition-colors duration-150 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Regulations
      </button>

      {/* Header body */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-sans-ui text-xs font-bold text-[var(--gold)] tracking-wide">
            {regulation.regulationCode}
          </span>
          <RegulationStatusBadge status={regulation.status || regulation.regulatoryStatus} />
          {regulation.category && (
            <span className="bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px] font-bold px-2.5 py-0.5 rounded-[var(--r-sm)] uppercase tracking-wider">
              {regulation.category}
            </span>
          )}
          <span className="bg-gray-100 text-gray-700 text-[10px] font-bold px-2 py-0.5 rounded-[var(--r-sm)] uppercase tracking-wider">
            {displayType}
          </span>
        </div>

        <h1 className="font-serif-display text-2xl md:text-3xl text-[var(--ink)] leading-snug tracking-tight">
          {regulation.title}
        </h1>
        {regulation.shortTitle && (
          <p className="text-sm font-semibold text-[var(--ink-mid)]">
            Commonly known as: {regulation.shortTitle}
          </p>
        )}

        {/* Scope Banner if present */}
        {regulation.scope && (
          <div className="p-3 bg-[var(--cream)]/60 border border-[var(--border-dk)] rounded-[var(--r)] text-xs text-[var(--ink)]">
            <span className="font-bold text-[10px] uppercase tracking-wider text-[#5a6e5c] block mb-0.5">Regulation Scope</span>
            <p className="leading-relaxed text-[#2b3a2d] font-medium">{regulation.scope}</p>
          </div>
        )}

        {/* Footer Meta */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[rgba(28,43,30,0.08)] text-[11px] text-[#8a9e8c]">
          <span className="flex items-center gap-1.5 font-medium text-[#5a6e5c]">
            <Globe className="w-3.5 h-3.5 text-[var(--sage)]" />
            {displayJurisdiction}
            {regulation.region && ` (${regulation.region})`}
          </span>
          {regulation.source?.name && (
            <span className="font-semibold text-[#5a6e5c]">
              Official Authority: {regulation.source.name}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
