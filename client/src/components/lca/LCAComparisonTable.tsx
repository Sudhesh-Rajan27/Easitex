import React from "react";
import { Award, ArrowLeft } from "lucide-react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import type { LCAReportData } from "../../services/lcaService";

interface CompareProps {
  reports: Partial<LCAReportData>[];
  onBack: () => void;
}

export const LCAComparisonTable: React.FC<CompareProps> = ({ reports, onBack }) => {
  if (reports.length === 0) {
    return (
      <div className="p-8 bg-white rounded-[var(--r-lg)] border border-[var(--border-dk)] text-center space-y-3">
        <h4 className="font-serif-display text-lg">No Products Available for Comparison</h4>
        <Button variant="secondary" onClick={onBack} icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Reports
        </Button>
      </div>
    );
  }

  // Find lowest carbon product
  const lowestCarbon = [...reports].sort((a, b) => (a.carbonFootprint || 0) - (b.carbonFootprint || 0))[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)]">
            Comparative Assessment
          </span>
          <h3 className="font-serif-display text-2xl text-[var(--ink)]">Product LCA Comparison</h3>
        </div>
        <Button variant="secondary" onClick={onBack} icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Reports
        </Button>
      </div>

      <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-x-auto shadow-xs p-4">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[var(--cream)] border-b border-[var(--border-dk)] text-[0.68rem] uppercase font-bold text-[var(--ink)]">
              <th className="p-3.5">Product Name</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Carbon Footprint</th>
              <th className="p-3.5">Water Footprint</th>
              <th className="p-3.5">Energy Consumption</th>
              <th className="p-3.5">Impact Rating</th>
              <th className="p-3.5 text-right">Highlight</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-dk)]">
            {reports.map((r) => {
              const isBest = r.productName === lowestCarbon?.productName;
              return (
                <tr
                  key={r._id || r.productName}
                  className={`hover:bg-amber-50/40 transition-colors ${
                    isBest ? "bg-emerald-50/50" : ""
                  }`}
                >
                  <td className="p-3.5 font-bold text-[var(--ink)]">{r.productName}</td>
                  <td className="p-3.5 text-[#5a6e5c]">{r.productCategory}</td>
                  <td className="p-3.5 font-bold text-[var(--ink)]">
                    {r.carbonFootprint} kg CO₂e
                  </td>
                  <td className="p-3.5 text-[#5a6e5c]">{r.waterFootprint} L</td>
                  <td className="p-3.5 text-[#5a6e5c]">{r.energyConsumption} kWh</td>
                  <td className="p-3.5">
                    <Badge variant={r.impactScore === "HIGH" ? "danger" : r.impactScore === "MEDIUM" ? "warning" : "success"}>
                      {r.impactScore}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-right font-semibold">
                    {isBest ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[0.65rem] rounded-full">
                        <Award className="w-3.5 h-3.5 text-emerald-600" /> Lowest Carbon
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
