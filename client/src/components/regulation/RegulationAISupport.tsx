import React from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, MessageSquare } from "lucide-react";
import type { Regulation } from "../../services/regulationService";

interface RegulationAISupportProps {
  regulation: Regulation;
}

export const RegulationAISupport: React.FC<RegulationAISupportProps> = ({
  regulation,
}) => {
  const navigate = useNavigate();

  const handleAskAI = () => {
    navigate("/ai-assistant", {
      state: {
        initialMessage: `Help me understand the compliance requirements, applicability criteria, and strategic impact of regulation ${regulation.regulationCode} (${regulation.title}) for my company.`,
      },
    });
  };

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold text-[var(--gold)] uppercase tracking-wider">
        <Sparkles className="w-4 h-4 fill-[var(--gold)] text-[var(--gold)]" />
        <span>EasiTex AI Assistance</span>
      </div>

      <div className="space-y-3">
        <p className="text-xs text-[var(--ink-mid)] font-semibold leading-snug">
          Need help understanding this regulation?
        </p>
        <p className="text-[11px] text-[#5a6e5c] leading-relaxed">
          Ask EasiTex AI to explain specific requirements, analyze your company's applicability, or identify operational impact areas.
        </p>

        <button
          onClick={handleAskAI}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[var(--cream)] hover:bg-[rgba(201,168,76,0.12)] text-[var(--ink)] border border-[var(--border-dk)] hover:border-[var(--gold)] font-semibold text-xs rounded-[var(--r)] transition-all duration-150 cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#5a6e5c]" />
          Ask EasiTex AI
        </button>
      </div>
    </div>
  );
};
