import React from "react";
import { CheckSquare, Shield } from "lucide-react";
import type { RegulationApplicability as ApplicabilityType } from "../../services/regulationService";

interface RegulationApplicabilityProps {
  applicability: ApplicabilityType;
}

export const RegulationApplicability: React.FC<RegulationApplicabilityProps> = ({
  applicability,
}) => {
  if (!applicability) {
    return null;
  }

  const hasData =
    (applicability.industries && applicability.industries.length > 0) ||
    (applicability.companyTypes && applicability.companyTypes.length > 0) ||
    (applicability.regions && applicability.regions.length > 0) ||
    (applicability.productCategories && applicability.productCategories.length > 0) ||
    (applicability.conditions && applicability.conditions.length > 0);

  if (!hasData) {
    return null;
  }

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-2.5 mb-3">
        <h3 className="font-serif-display text-lg text-[var(--ink)]">
          Target Applicability
        </h3>
        <span className="text-[10px] bg-blue-50 text-blue-800 border border-blue-100 font-bold px-2 py-0.5 rounded-[var(--r-sm)] uppercase tracking-wider">
          Classification
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Regions */}
        {applicability.regions && applicability.regions.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-[#5a6e5c] uppercase tracking-wider block">
              Applicable Regions
            </span>
            <div className="flex flex-wrap gap-1.5">
              {applicability.regions.map((region) => (
                <span
                  key={region}
                  className="bg-gray-50 text-[var(--ink-mid)] border border-[var(--border-dk)] text-xs px-2.5 py-1 rounded-[var(--r)]"
                >
                  {region}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Industries */}
        {applicability.industries && applicability.industries.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-[#5a6e5c] uppercase tracking-wider block">
              Sectors & Industries
            </span>
            <div className="flex flex-wrap gap-1.5">
              {applicability.industries.map((ind) => (
                <span
                  key={ind}
                  className="bg-gray-50 text-[var(--ink-mid)] border border-[var(--border-dk)] text-xs px-2.5 py-1 rounded-[var(--r)]"
                >
                  {ind.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Company Types */}
        {applicability.companyTypes && applicability.companyTypes.length > 0 && (
          <div className="space-y-1.5 sm:col-span-2">
            <span className="text-[10px] font-bold text-[#5a6e5c] uppercase tracking-wider block">
              In-Scope Entities
            </span>
            <div className="flex flex-wrap gap-1.5">
              {applicability.companyTypes.map((type) => (
                <span
                  key={type}
                  className="bg-gray-50 text-[var(--ink-mid)] border border-[var(--border-dk)] text-xs px-2.5 py-1 rounded-[var(--r)]"
                >
                  {type}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Product Categories */}
        {applicability.productCategories && applicability.productCategories.length > 0 && (
          <div className="space-y-1.5 sm:col-span-2">
            <span className="text-[10px] font-bold text-[#5a6e5c] uppercase tracking-wider block">
              Affected Products
            </span>
            <div className="flex flex-wrap gap-1.5">
              {applicability.productCategories.map((cat) => (
                <span
                  key={cat}
                  className="bg-gray-50 text-[var(--ink-mid)] border border-[var(--border-dk)] text-xs px-2.5 py-1 rounded-[var(--r)] animate-in fade-in duration-200"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Conditions */}
        {applicability.conditions && applicability.conditions.length > 0 && (
          <div className="space-y-2 sm:col-span-2 pt-2 border-t border-[rgba(28,43,30,0.06)]">
            <span className="text-[10px] font-bold text-[#5a6e5c] uppercase tracking-wider block">
              Compliance Thresholds & Conditions
            </span>
            <ul className="space-y-2 text-xs text-[var(--ink-mid)]">
              {applicability.conditions.map((cond, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckSquare className="w-4 h-4 text-[var(--sage)] flex-shrink-0 mt-0.5" />
                  <span>{cond}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Advisory notice */}
      <div className="bg-[rgba(122,158,126,0.08)] border border-[rgba(122,158,126,0.15)] text-[#4a5c4c] p-4 rounded-[var(--r)] text-xs flex gap-2.5">
        <Shield className="w-5 h-5 text-[var(--sage)] flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Compliance Advisory</p>
          <p className="leading-relaxed">
            The target applicability rules listed above represent overall regulatory disclosures. 
            Individualized enterprise compliance determinations are complex and context-dependent. 
            Use the EasiTex AI Assistant to evaluate your business data against these regulations.
          </p>
        </div>
      </div>
    </div>
  );
};
