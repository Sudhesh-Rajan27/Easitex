import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Loader2, Sparkles, ShieldCheck } from "lucide-react";
import { useAssessmentStore } from "../../context/useAssessmentStore";

interface GeneratingModalProps {
  isOpen: boolean;
}

const generationSteps = [
  "Analyzing company information & manufacturing capacity",
  "Identifying applicable regulations (ESPR, CSRD, DPP)",
  "Synthesizing baseline 90-Day Action Plan roadmap",
  "Initializing Compliance Dashboard",
];

export const GeneratingProfileModal: React.FC<GeneratingModalProps> = ({ isOpen }) => {
  const navigate = useNavigate();
  const [completedIndex, setCompletedIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    setCompletedIndex(0);
    const interval = setInterval(() => {
      setCompletedIndex((prev) => {
        if (prev < generationSteps.length - 1) return prev + 1;
        clearInterval(interval);
        setTimeout(() => {
          useAssessmentStore.setState({ isGenerating: false });
          navigate("/compliance-dashboard");
        }, 1000);
        return prev;
      });
    }, 900);

    return () => clearInterval(interval);
  }, [isOpen, navigate]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[var(--ink)]/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-lg bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-8 shadow-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-amber-50 text-[var(--gold)] flex items-center justify-center mx-auto shadow-md">
          <Sparkles className="w-8 h-8 animate-pulse" />
        </div>

        <div>
          <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)]">
            AI Engine Processing
          </span>
          <h3 className="font-serif-display text-2xl text-[var(--ink)] mt-1">
            Generating Compliance Profile...
          </h3>
          <p className="text-xs text-[#5a6e5c] mt-1">
            Building your personalized dashboard and regulatory scope
          </p>
        </div>

        {/* Step Progress Checklist */}
        <div className="space-y-3 text-left bg-[var(--cream)] p-5 rounded-[var(--r-lg)] border border-[var(--border-dk)]">
          {generationSteps.map((stepText, idx) => {
            const isDone = idx <= completedIndex;
            const isCurrent = idx === completedIndex;

            return (
              <div key={idx} className="flex items-center gap-3 text-xs">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="w-4 h-4 text-[var(--gold)] animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-gray-300 shrink-0" />
                )}
                <span className={isDone ? "font-semibold text-[var(--ink)]" : "text-[#5a6e5c]"}>
                  {stepText}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-[var(--sage)] font-medium">
          <ShieldCheck className="w-4 h-4" />
          <span>EasiTex Automated Regulation Engine Active</span>
        </div>
      </div>
    </div>
  );
};
