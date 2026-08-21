import React from "react";
import { Card } from "../ui/Card";
import type { StageImpact } from "../../services/lcaService";

interface BreakdownProps {
  breakdown?: {
    rawMaterials: StageImpact;
    manufacturing: StageImpact;
    transportation: StageImpact;
    packaging: StageImpact;
    endOfLife: StageImpact;
  };
  totalCarbon: number;
}

export const LifecycleStageBreakdown: React.FC<BreakdownProps> = ({ breakdown, totalCarbon }) => {
  const stages = [
    { label: "Raw Materials", data: breakdown?.rawMaterials, color: "bg-amber-500" },
    { label: "Manufacturing", data: breakdown?.manufacturing, color: "bg-emerald-600" },
    { label: "Transportation", data: breakdown?.transportation, color: "bg-blue-500" },
    { label: "Packaging", data: breakdown?.packaging, color: "bg-purple-500" },
    { label: "End-of-Life", data: breakdown?.endOfLife, color: "bg-gray-500" },
  ];

  const total = totalCarbon > 0 ? totalCarbon : 1;

  return (
    <Card className="p-6 space-y-6 shadow-xs">
      <div className="border-b border-[var(--border-dk)] pb-3">
        <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)]">
          ISO 14040 Lifecycle Analysis
        </span>
        <h3 className="font-serif-display text-lg text-[var(--ink)] mt-0.5">
          Emissions Breakdown by Lifecycle Stage
        </h3>
      </div>

      <div className="space-y-4">
        {stages.map((st) => {
          const carbon = st.data?.carbon || 0;
          const water = st.data?.water || 0;
          const energy = st.data?.energy || 0;
          const pct = Math.min(100, Math.round((carbon / total) * 100));

          return (
            <div key={st.label} className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between font-semibold">
                <span className="text-[var(--ink)]">{st.label}</span>
                <div className="flex items-center gap-3 text-[#5a6e5c]">
                  <span>{water} L Water</span>
                  <span>{energy} MJ Energy</span>
                  <span className="font-bold text-[var(--ink)]">{carbon} kg CO₂e ({pct}%)</span>
                </div>
              </div>

              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${st.color} transition-all duration-500 rounded-full`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
