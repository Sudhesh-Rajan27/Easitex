import React from "react";
import { RequirementCard } from "./RequirementCard";
import type { RegulationRequirement } from "../../services/regulationService";

interface RequirementListProps {
  requirements: RegulationRequirement[];
}

export const RequirementList: React.FC<RequirementListProps> = ({
  requirements,
}) => {
  if (!requirements || requirements.length === 0) {
    return (
      <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 text-center text-xs text-[#5a6e5c]">
        No specific requirements documented for this regulation.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif-display text-lg text-[var(--ink)] border-b border-[var(--border-dk)] pb-2 mb-3">
        Key Requirements ({requirements.length})
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {requirements.map((req, index) => (
          <RequirementCard key={index} requirement={req} index={index + 1} />
        ))}
      </div>
    </div>
  );
};
