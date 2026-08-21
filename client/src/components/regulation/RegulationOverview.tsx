import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import { MarkdownRenderer } from "../ui/MarkdownRenderer";

interface RegulationOverviewProps {
  description: string;
  summary: string;
  regulationCode?: string;
}

export const RegulationOverview: React.FC<RegulationOverviewProps> = ({
  description,
  summary,
  regulationCode,
}) => {
  const queryText = regulationCode
    ? `Does ${regulationCode} currently have specific textile requirements and what is its compliance timeline?`
    : `Explain textile compliance requirements.`;

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 space-y-6">
      <div>
        <h3 className="font-serif-display text-lg text-[var(--ink)] border-b border-[var(--border-dk)] pb-2 mb-3">
          Executive Summary
        </h3>
        <p className="text-xs md:text-sm text-[var(--ink-mid)] leading-relaxed italic bg-gray-50 border-l-2 border-[var(--gold)] p-3 rounded-r-[var(--r)]">
          {summary}
        </p>
      </div>

      {/* Ask EasiTex AI Banner */}
      <div className="bg-gradient-to-r from-[var(--ink)] to-[#2d4030] text-white p-4 rounded-[var(--r-lg)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--gold)] text-[var(--ink)] rounded-full shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-serif-display text-sm text-[var(--cream)] font-bold">Have questions about {regulationCode || "this regulation"}?</h4>
            <p className="text-[11px] text-gray-300">Ask EasiTex AI Assistant to evaluate your business data against these rules.</p>
          </div>
        </div>
        <Link
          to={`/ai-assistant?prompt=${encodeURIComponent(queryText)}`}
          className="px-3 py-1.5 bg-[var(--gold)] text-[var(--ink)] text-xs font-bold rounded hover:bg-[var(--gold-lt)] transition-colors inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer"
        >
          Ask EasiTex about this regulation
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div>
        <h3 className="font-serif-display text-lg text-[var(--ink)] border-b border-[var(--border-dk)] pb-2 mb-3">
          Overview & Description
        </h3>
        <div className="text-xs md:text-sm text-[var(--ink-mid)] leading-relaxed prose max-w-none">
          <MarkdownRenderer content={description} />
        </div>
      </div>
    </div>
  );
};
