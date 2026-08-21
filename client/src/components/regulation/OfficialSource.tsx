import React from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";
import type { RegulationSource } from "../../services/regulationService";

interface OfficialSourceProps {
  source: RegulationSource;
}

export const OfficialSource: React.FC<OfficialSourceProps> = ({ source }) => {
  const hasSource = source && (source.name || source.url);

  if (!hasSource) {
    return null;
  }

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 space-y-4">
      <span className="text-[10px] font-bold text-[#5a6e5c] uppercase tracking-wider block">
        Verifiable Source
      </span>

      <div className="space-y-3">
        {source.name && (
          <div>
            <span className="text-[10px] text-[#888] block">Authority</span>
            <span className="text-xs font-semibold text-[var(--ink)] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--sage)]" />
              {source.name}
            </span>
          </div>
        )}

        {source.documentTitle && (
          <div>
            <span className="text-[10px] text-[#888] block">Official Reference Document</span>
            <span className="text-xs font-medium text-[var(--ink-mid)] italic">
              "{source.documentTitle}"
            </span>
          </div>
        )}

        {source.url && (
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[var(--ink)] text-[var(--cream)] hover:bg-[var(--ink-mid)] font-semibold text-xs rounded-[var(--r)] transition-colors duration-150 cursor-pointer shadow-xs"
          >
            View Official Source
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
};
