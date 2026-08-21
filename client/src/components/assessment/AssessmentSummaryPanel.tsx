import React from "react";
import { ShieldCheck, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Badge } from "../ui/Badge";
import type { WizardStep } from "../../context/useAssessmentStore";

interface SummaryPanelProps {
  currentStep: WizardStep;
  completionPercentage: number;
}

export const AssessmentSummaryPanel: React.FC<SummaryPanelProps> = ({
  currentStep,
  completionPercentage,
}) => {
  const estMinutesRemaining = Math.max(1, Math.ceil((100 - completionPercentage) / 15));

  const sections = [
    { name: "Company Profile", step: 1 },
    { name: "Manufacturing Data", step: 2 },
    { name: "Environmental Practices", step: 3 },
    { name: "Certifications", step: 4 },
    { name: "Sustainability Goals", step: 5 },
  ];

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 shadow-md sticky top-20 space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-amber-50 text-[var(--gold)] rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-serif-display text-base text-[var(--ink)]">Assessment Progress</h4>
            <span className="text-[0.68rem] text-[#5a6e5c]">Live Completion Readiness</span>
          </div>
        </div>
        <Badge variant={completionPercentage >= 80 ? "success" : "warning"}>
          {completionPercentage}% Complete
        </Badge>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex justify-between text-xs text-[#5a6e5c] mb-1.5 font-medium">
          <span>Completion Readiness</span>
          <span>{completionPercentage}%</span>
        </div>
        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--gold)] transition-all duration-300 rounded-full"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Estimated Time Remaining */}
      <div className="flex items-center gap-2 text-xs text-[#5a6e5c] bg-[var(--cream)] p-3 rounded-[var(--r)]">
        <Clock className="w-4 h-4 text-[var(--sage)] shrink-0" />
        <span>
          Approximately <strong>{estMinutesRemaining} mins</strong> remaining
        </span>
      </div>

      {/* Section Completion List */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c]">
          Sections Checklist
        </span>
        <div className="space-y-1.5">
          {sections.map((s) => {
            const isCompleted = currentStep > s.step;
            const isCurrent = currentStep === s.step;

            return (
              <div
                key={s.step}
                className={`flex items-center justify-between p-2 rounded-[var(--r)] text-xs ${
                  isCurrent ? "bg-amber-50 border border-amber-200" : "bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2">
                  {isCompleted ? (
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-gray-400" />
                  )}
                  <span className={isCurrent ? "font-semibold text-[var(--ink)]" : "text-[#5a6e5c]"}>
                    {s.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
