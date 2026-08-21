import React from "react";
import type { WizardStep } from "../../context/useAssessmentStore";

interface StepperProps {
  currentStep: WizardStep;
  onSelectStep: (step: WizardStep) => void;
}

const steps = [
  { id: 1, label: "Company" },
  { id: 2, label: "Manufacturing" },
  { id: 3, label: "Environment" },
  { id: 4, label: "Certifications" },
  { id: 5, label: "Goals" },
  { id: 6, label: "Review" },
];

export const AssessmentStepper: React.FC<StepperProps> = ({ currentStep, onSelectStep }) => {
  if (currentStep === 0 || currentStep === 7) return null;

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-4 sm:p-6 mb-8 shadow-xs">
      <div className="flex items-center justify-between">
        {steps.map((s, idx) => {
          const isDone = currentStep > s.id;
          const isActive = currentStep === s.id;

          return (
            <React.Fragment key={s.id}>
              <div
                onClick={() => onSelectStep(s.id as WizardStep)}
                className="flex flex-col items-center gap-1.5 cursor-pointer group"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 ${
                    isDone
                      ? "bg-[var(--sage)] text-white"
                      : isActive
                      ? "bg-[var(--gold)] text-[var(--ink)] shadow-md ring-4 ring-amber-100"
                      : "bg-gray-100 text-gray-400 group-hover:bg-gray-200"
                  }`}
                >
                  {isDone ? "✓" : s.id}
                </div>
                <span
                  className={`text-[0.68rem] font-semibold hidden sm:block ${
                    isActive ? "text-[var(--ink)]" : "text-[#5a6e5c]"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-2 transition-colors ${
                    isDone ? "bg-[var(--sage)]" : "bg-gray-200"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
