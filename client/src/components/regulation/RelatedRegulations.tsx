import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import type { Regulation } from "../../services/regulationService";

interface RelatedRegulationsProps {
  related: Omit<Regulation, "requirements" | "description" | "updates">[];
}

export const RelatedRegulations: React.FC<RelatedRegulationsProps> = ({
  related,
}) => {
  if (!related || related.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 space-y-3">
      <span className="text-[10px] font-bold text-[#5a6e5c] uppercase tracking-wider block font-sans-ui">
        Related Frameworks
      </span>
      <div className="space-y-3">
        {related.map((reg) => (
          <Link
            key={reg._id}
            to={`/regulations/${reg.regulationCode}`}
            className="flex items-start gap-2.5 p-2 rounded-[var(--r)] hover:bg-[rgba(122,158,126,0.06)] group transition-all duration-150"
          >
            <BookOpen className="w-4 h-4 text-[var(--sage)] mt-0.5 flex-shrink-0" />
            <div className="space-y-0.5 min-w-0 flex-1">
              <span className="text-[9px] font-bold text-[var(--gold)] uppercase block">
                {reg.regulationCode}
              </span>
              <span className="text-xs font-semibold text-[var(--ink)] block truncate group-hover:text-[var(--gold)] transition-colors duration-150">
                {reg.shortTitle || reg.title}
              </span>
              <span className="text-[10px] text-[#888] block">
                {reg.jurisdiction} · {reg.regulationType}
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#bbb] group-hover:text-[var(--gold)] group-hover:translate-x-0.5 transition-all duration-150 self-center flex-shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
};
