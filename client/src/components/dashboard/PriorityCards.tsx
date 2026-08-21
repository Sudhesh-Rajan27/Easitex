import React from "react";
import { AlertOctagon, CheckCircle2, TrendingUp, ArrowRight } from "lucide-react";
import { Badge } from "../ui/Badge";
import type { MissingRequirementItem } from "../../services/dashboardService";

interface PriorityCardProps {
  item: MissingRequirementItem;
}

export const PriorityRequirementCard: React.FC<PriorityCardProps> = ({ item }) => {
  let badgeVariant: "danger" | "warning" | "info" = "info";
  if (item.priority === "HIGH") badgeVariant = "danger";
  else if (item.priority === "MEDIUM") badgeVariant = "warning";

  return (
    <div className="p-5 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] shadow-xs space-y-3 hover:border-amber-300 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-lg ${item.priority === "HIGH" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"}`}>
            <AlertOctagon className="w-4 h-4" />
          </div>
          <h4 className="font-semibold text-sm text-[var(--ink)]">{item.requirement}</h4>
        </div>
        <Badge variant={badgeVariant}>{item.priority} PRIORITY</Badge>
      </div>

      <p className="text-xs text-[#5a6e5c] leading-relaxed">{item.reason}</p>

      <div className="p-3 bg-[var(--cream)] rounded-[var(--r)] border border-[var(--border-dk)] flex items-start gap-2 text-xs text-[var(--ink)]">
        <ArrowRight className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" />
        <span>
          <strong>Recommendation:</strong> {item.recommendation}
        </span>
      </div>
    </div>
  );
};

export const StrengthCard: React.FC<{ text: string }> = ({ text }) => (
  <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-[var(--r-lg)] flex items-center gap-3 shadow-xs">
    <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
      <CheckCircle2 className="w-4 h-4" />
    </div>
    <span className="text-xs font-semibold text-emerald-900">{text}</span>
  </div>
);

export const ImprovementCard: React.FC<{ text: string; index: number }> = ({ text, index }) => (
  <div className="p-4 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] flex items-center justify-between gap-3 shadow-xs hover:border-[var(--gold)] transition-colors">
    <div className="flex items-center gap-3">
      <div className="w-7 h-7 rounded-lg bg-amber-50 text-[var(--gold)] font-serif-display font-bold flex items-center justify-center text-xs shrink-0">
        #{index + 1}
      </div>
      <span className="text-xs font-medium text-[var(--ink)]">{text}</span>
    </div>
    <TrendingUp className="w-4 h-4 text-[var(--sage)] shrink-0" />
  </div>
);
