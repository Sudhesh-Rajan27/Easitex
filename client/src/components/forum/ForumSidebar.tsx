import React from "react";
import {
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export const ForumSidebar: React.FC = () => {
  const guidelines = [
    "Be respectful and professional to all community members.",
    "Share verifiable sustainability information & best practices.",
    "Avoid personal attacks, self-promotion, or spam.",
    "Do not post misleading or unverified compliance advice.",
    "Keep discussions relevant to textiles, ESG, and regulations.",
  ];

  return (
    <div className="space-y-6">

      {/* Community Guidelines */}
      <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 pb-2 border-b border-[var(--border-dk)]">
          <ShieldCheck className="w-4 h-4 text-[var(--sage)]" />
          <h3 className="font-semibold text-xs text-[var(--ink)] uppercase tracking-wider font-sans-ui">
            Community Guidelines
          </h3>
        </div>

        <ul className="space-y-2 text-xs text-[#5a6e5c]">
          {guidelines.map((rule, idx) => (
            <li key={idx} className="flex items-start gap-2 leading-relaxed">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
