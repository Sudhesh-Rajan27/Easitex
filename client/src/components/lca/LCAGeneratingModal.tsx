import React, { useEffect, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";

const MESSAGES = [
  "Analyzing product lifecycle inputs...",
  "Calculating ISO 14040/14044 carbon footprint...",
  "Evaluating water usage & chemical factors...",
  "Generating lifecycle stage breakdown...",
  "Finalizing environmental impact score...",
];

export const LCAGeneratingModal: React.FC<{ isOpen: boolean }> = ({ isOpen }) => {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % MESSAGES.length);
    }, 900);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink)]/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white p-8 rounded-[var(--r-lg)] max-w-md w-full shadow-2xl text-center space-y-5 border border-[var(--border-dk)]">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-[var(--gold)] flex items-center justify-center mx-auto shadow-xs">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>

        <div className="space-y-1">
          <span className="text-[0.65rem] font-bold tracking-widest uppercase text-[var(--gold)] flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> ISO 14040 Calculation Engine
          </span>
          <h3 className="font-serif-display text-xl text-[var(--ink)]">
            Generating LCA Impact Report
          </h3>
          <p className="text-xs text-[#5a6e5c] h-6 transition-all duration-300 font-medium">
            {MESSAGES[msgIdx]}
          </p>
        </div>
      </div>
    </div>
  );
};
