import React from "react";
import { Check } from "lucide-react";
import type { WizardStep } from "../../context/useLCAStore";

interface StepperProps {
  currentStep: WizardStep;
  onStepClick: (step: WizardStep) => void;
}

const STEPS = [
  { id: 1, label: "Product Info" },
  { id: 2, label: "Raw Materials" },
  { id: 3, label: "Manufacturing" },
  { id: 4, label: "Transport" },
  { id: 5, label: "Packaging" },
  { id: 6, label: "End of Life" },
  { id: 7, label: "Review" },
];

export const LCAWizardStepper: React.FC<StepperProps> = ({ currentStep, onStepClick }) => {
  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-4 shadow-xs">
      <div className="flex items-center justify-between overflow-x-auto gap-2 pb-1">
        {STEPS.map((s) => {
          const isDone = currentStep > s.id;
          const isCurrent = currentStep === s.id;

          let circleClass = "bg-gray-100 text-gray-400 border-gray-300";
          if (isDone) circleClass = "bg-[var(--gold)] text-white border-[var(--gold)]";
          else if (isCurrent) circleClass = "bg-[var(--ink)] text-white border-[var(--ink)]";

          return (
            <div
              key={s.id}
              onClick={() => isDone && onStepClick(s.id as WizardStep)}
              className={`flex items-center gap-2 shrink-0 cursor-pointer ${
                isDone ? "hover:opacity-80" : ""
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full border flex items-center justify-center font-bold text-xs transition-colors ${circleClass}`}
              >
                {isDone ? <Check className="w-4 h-4" /> : s.id}
              </div>
              <span
                className={`text-xs font-medium whitespace-nowrap ${
                  isCurrent ? "text-[var(--ink)] font-bold" : "text-[#5a6e5c]"
                }`}
              >
                {s.label}
              </span>
              {s.id < 7 && <span className="text-gray-300 mx-1">/</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
