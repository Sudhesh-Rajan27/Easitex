import React from "react";
import { Badge } from "../ui/Badge";
import type { RegulationRequirement } from "../../services/regulationService";

interface RequirementCardProps {
  requirement: RegulationRequirement;
  index: number;
}

export const RequirementCard: React.FC<RequirementCardProps> = ({
  requirement,
  index,
}) => {
  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 hover:shadow-xs transition-shadow duration-150 flex flex-col justify-between gap-4">
      <div className="space-y-2.5">
        {/* Top meta row */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold text-[var(--gold)] uppercase tracking-wider">
            Requirement #{index}
          </span>
          <div className="flex items-center gap-1.5">
            {requirement.category && (
              <span className="bg-gray-100 text-gray-600 text-[9px] font-bold px-2 py-0.5 rounded-[var(--r-sm)] uppercase tracking-wider">
                {requirement.category.replace(/_/g, " ")}
              </span>
            )}
            <Badge variant={requirement.mandatory ? "danger" : "neutral"} className="!px-2 !py-0.5 text-[9px]">
              {requirement.mandatory ? "Mandatory" : "Recommended"}
            </Badge>
          </div>
        </div>

        {/* Title */}
        <h4 className="font-serif-display text-base text-[var(--ink)] leading-snug">
          {requirement.title}
        </h4>

        {/* Description */}
        <p className="text-xs text-[#5a6e5c] leading-relaxed">
          {requirement.description}
        </p>

        {/* Applicability specificity */}
        {requirement.applicability && (
          <div className="bg-gray-50 border-l border-gray-300 pl-3 py-1 text-[11px] text-[var(--ink-mid)] mt-2">
            <span className="font-semibold text-[#5a6e5c]">Applies to:</span> {requirement.applicability}
          </div>
        )}
      </div>

    </div>
  );
};
