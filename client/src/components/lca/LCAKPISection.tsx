import React from "react";
import { Cloud, Droplets, Zap, Award } from "lucide-react";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import type { LCAReportData } from "../../services/lcaService";

interface KPIProps {
  report: LCAReportData;
}

export const LCAKPISection: React.FC<KPIProps> = ({ report }) => {
  let badgeVariant: "success" | "warning" | "danger" = "success";
  if (report.impactScore === "HIGH") badgeVariant = "danger";
  else if (report.impactScore === "MEDIUM") badgeVariant = "warning";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Carbon */}
      <Card className="p-6 space-y-2 border-l-4 border-amber-500 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
            Carbon Footprint
          </span>
          <Cloud className="w-5 h-5 text-[var(--gold)]" />
        </div>
        <span className="font-serif-display text-3xl font-bold text-[var(--ink)] block">
          {report.carbonFootprint} <span className="text-sm font-normal">kg CO₂e</span>
        </span>
        <p className="text-[0.68rem] text-[#5a6e5c]">ISO 14040/14044 Cradle-to-Gate</p>
      </Card>

      {/* Water */}
      <Card className="p-6 space-y-2 border-l-4 border-blue-500 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
            Water Footprint
          </span>
          <Droplets className="w-5 h-5 text-blue-500" />
        </div>
        <span className="font-serif-display text-3xl font-bold text-[var(--ink)] block">
          {report.waterFootprint} <span className="text-sm font-normal">Liters</span>
        </span>
        <p className="text-[0.68rem] text-[#5a6e5c]">Raw material & dyeing process water</p>
      </Card>

      {/* Energy */}
      <Card className="p-6 space-y-2 border-l-4 border-amber-400 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
            Energy Usage
          </span>
          <Zap className="w-5 h-5 text-amber-500" />
        </div>
        <span className="font-serif-display text-3xl font-bold text-[var(--ink)] block">
          {report.energyConsumption} <span className="text-sm font-normal">kWh</span>
        </span>
        <p className="text-[0.68rem] text-[#5a6e5c]">Cumulative thermal & electrical energy</p>
      </Card>

      {/* Impact Score */}
      <Card className="p-6 space-y-2 border-l-4 border-emerald-500 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
            Impact Rating
          </span>
          <Award className="w-5 h-5 text-emerald-600" />
        </div>
        <div className="mt-1">
          <Badge variant={badgeVariant}>{report.impactScore} ENVIRONMENTAL IMPACT</Badge>
        </div>
        <p className="text-[0.68rem] text-[#5a6e5c] mt-1">Verified against textile benchmarks</p>
      </Card>
    </div>
  );
};
