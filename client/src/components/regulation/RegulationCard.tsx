import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Globe, FileText } from "lucide-react";
import { RegulationStatusBadge } from "./RegulationStatusBadge";
import type { Regulation } from "../../services/regulationService";

interface RegulationCardProps {
  regulation: Regulation;
  isFeatured?: boolean;
}

export const RegulationCard: React.FC<RegulationCardProps> = ({
  regulation,
  isFeatured = false,
}) => {
  const displayJurisdiction =
    regulation.jurisdiction === "GLOBAL" ? "Global Scope" : `${regulation.jurisdiction} Jurisdiction`;
  
  const displayType = regulation.regulationType.replace(/_/g, " ");

  return (
    <div
      className={`bg-white border rounded-[var(--r-lg)] overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between ${
        isFeatured
          ? "border-[var(--gold)] ring-1 ring-[rgba(201,168,76,0.15)] col-span-1 sm:col-span-2 lg:col-span-3"
          : "border-[var(--border-dk)]"
      }`}
    >
      {/* Featured Header decoration */}
      {isFeatured && (
        <div className="bg-[var(--gold)] text-[var(--ink)] text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 flex items-center justify-between border-b border-[var(--gold)]">
          <span>Priority Compliance Focus</span>
          <span>PPWR / Key Framework</span>
        </div>
      )}

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3.5">
          {/* Tagline / Meta row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-[#5a6e5c] uppercase tracking-wider">
            <span className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-[var(--sage)]" />
              {displayJurisdiction}
            </span>
            <span className="flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-[#888]" />
              {displayType}
            </span>
          </div>

          {/* Heading */}
          <div className="space-y-1.5">
            <span className="font-sans-ui text-xs font-bold text-[var(--gold)] tracking-wide block">
              {regulation.regulationCode}
            </span>
            <h3 className="font-serif-display text-lg md:text-xl text-[var(--ink)] leading-snug hover:text-[var(--gold)] transition-colors duration-150">
              <Link to={`/regulations/${regulation.regulationCode}`}>
                {regulation.title}
              </Link>
            </h3>
          </div>

          {/* Description */}
          <p className="text-xs text-[#5a6e5c] leading-relaxed line-clamp-3">
            {regulation.summary}
          </p>

          {/* Affected Areas badges */}
          {regulation.affectedAreas && regulation.affectedAreas.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {regulation.affectedAreas.slice(0, 3).map((area) => (
                <span
                  key={area}
                  className="bg-[rgba(122,158,126,0.08)] text-[var(--sage)] border border-[rgba(122,158,126,0.15)] text-[9px] font-bold px-2 py-0.5 rounded-[var(--r-sm)] uppercase tracking-wider"
                >
                  {area.replace(/_/g, " ")}
                </span>
              ))}
              {regulation.affectedAreas.length > 3 && (
                <span className="bg-gray-100 text-gray-500 border border-gray-200 text-[9px] font-bold px-1.5 py-0.5 rounded-[var(--r-sm)]">
                  +{regulation.affectedAreas.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer info & action */}
        <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-[rgba(28,43,30,0.06)]">
          {/* Status Badge */}
          <RegulationStatusBadge status={regulation.status || regulation.regulatoryStatus} />

          <Link
            to={`/regulations/${regulation.regulationCode}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink)] hover:text-[var(--gold)] transition-colors duration-150 group"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform duration-150" />
          </Link>
        </div>
      </div>
    </div>
  );
};
