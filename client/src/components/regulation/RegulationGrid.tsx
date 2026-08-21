import React from "react";
import { RegulationCard } from "./RegulationCard";
import type { Regulation } from "../../services/regulationService";

interface RegulationGridProps {
  regulations: Regulation[];
  excludeIds?: string[];
}

export const RegulationGrid: React.FC<RegulationGridProps> = ({
  regulations,
  excludeIds = [],
}) => {
  const displayRegulations = regulations.filter((r) => !excludeIds.includes(r._id));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {displayRegulations.map((reg) => (
        <RegulationCard key={reg._id} regulation={reg} />
      ))}
    </div>
  );
};
