import React from "react";
import type { AffectedArea } from "../../services/regulationService";

interface AffectedAreasProps {
  areas: AffectedArea[];
}

export const AffectedAreas: React.FC<AffectedAreasProps> = ({ areas }) => {
  if (!areas || areas.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 space-y-3">
      <span className="text-[10px] font-bold text-[#5a6e5c] uppercase tracking-wider block">
        Affected Compliance Areas
      </span>
      <div className="flex flex-wrap gap-2">
        {areas.map((area) => (
          <span
            key={area}
            className="bg-[rgba(122,158,126,0.08)] text-[var(--sage)] border border-[rgba(122,158,126,0.15)] text-[10px] font-semibold px-2.5 py-1 rounded-[var(--r-sm)] uppercase tracking-wider font-sans-ui"
          >
            {area.replace(/_/g, " ")}
          </span>
        ))}
      </div>
    </div>
  );
};
