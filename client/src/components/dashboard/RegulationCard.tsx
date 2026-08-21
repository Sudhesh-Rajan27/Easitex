import React, { useState } from "react";
import { ChevronDown, ChevronUp, Scale, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { Badge } from "../ui/Badge";
import type { RegulationStatusItem, RequirementChecklistItem } from "../../services/dashboardService";

interface RegulationCardProps {
  item: RegulationStatusItem;
  requirements?: RequirementChecklistItem[];
}

export const RegulationCard: React.FC<RegulationCardProps> = ({ item, requirements = [] }) => {
  const [expanded, setExpanded] = useState(false);

  const regReqs = requirements.filter(
    (r) => r.regulationCode.toUpperCase() === item.code.toUpperCase()
  );

  let variant: "success" | "warning" | "danger" | "info" = "info";
  if (item.status === "COMPLIANT") variant = "success";
  else if (item.status === "PARTIALLY_COMPLIANT") variant = "info";
  else if (item.status === "NEEDS_IMPROVEMENT") variant = "warning";
  else variant = "danger";

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 shadow-xs hover:shadow-md transition-all space-y-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-[var(--gold)] rounded-xl shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-gray-100 text-[0.65rem] font-bold tracking-wider text-gray-700 rounded-md">
                {item.code}
              </span>
              <Badge variant={variant}>{item.status.replace("_", " ")}</Badge>
            </div>
            <h4 className="font-serif-display text-base text-[var(--ink)] mt-1">{item.regulation}</h4>
          </div>
        </div>
        <div className="text-right">
          <span className="font-serif-display text-2xl font-bold text-[var(--ink)]">{item.score}%</span>
          <span className="block text-[0.65rem] text-[#5a6e5c] font-medium">Compliance</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              item.score >= 80 ? "bg-emerald-500" : item.score >= 60 ? "bg-[var(--gold)]" : "bg-amber-500"
            }`}
            style={{ width: `${item.score}%` }}
          />
        </div>
      </div>

      {/* Accordion Toggle */}
      {regReqs.length > 0 && (
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between text-xs font-semibold text-[var(--ink)] hover:text-[var(--gold)] pt-2 border-t border-[var(--border-dk)] transition-colors"
          >
            <span>{regReqs.length} Specific Requirements</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {expanded && (
            <div className="mt-3 space-y-2 pt-2 border-t border-dashed border-[var(--border-dk)] animate-in fade-in duration-200">
              {regReqs.map((req, idx) => (
                <div key={idx} className="p-2.5 bg-[var(--cream)] rounded-[var(--r)] text-xs space-y-1">
                  <div className="flex items-center justify-between font-medium">
                    <span className="text-[var(--ink)] flex items-center gap-1.5">
                      {req.status === "COMPLIANT" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      {req.status === "PARTIAL" && <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                      {req.status === "NOT_COMPLIANT" && <XCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />}
                      {req.requirement}
                    </span>
                    <Badge variant={req.status === "COMPLIANT" ? "success" : req.status === "PARTIAL" ? "warning" : "danger"}>
                      {req.status}
                    </Badge>
                  </div>
                  {req.remarks && <p className="text-[0.68rem] text-[#5a6e5c] pl-5">{req.remarks}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
