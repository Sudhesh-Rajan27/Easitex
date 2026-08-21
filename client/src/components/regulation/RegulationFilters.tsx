import React, { useState } from "react";
import { Filter, X, ChevronDown } from "lucide-react";
import { useRegulationStore } from "../../context/useRegulationStore";
import { Button } from "../ui/Button";

export const RegulationFilters: React.FC = () => {
  const {
    selectedJurisdiction,
    selectedStatus,
    selectedType,
    selectedArea,
    selectedIndustry,
    selectedTag,
    setFilters,
    clearFilters,
  } = useRegulationStore();

  const [isOpenMobile, setIsOpenMobile] = useState(false);

  // Filter option arrays
  const jurisdictions = ["ALL", "EU", "USA", "UK", "GLOBAL", "OTHER"];
  const statuses = ["ALL", "ACTIVE", "UPCOMING", "PROPOSED", "ARCHIVED"];
  const types = ["ALL", "REGULATION", "DIRECTIVE", "STANDARD", "ACT", "POLICY"];
  const industries = ["ALL", "TEXTILE", "GARMENTS", "APPAREL", "FOOTWEAR", "GENERAL"];
  const areas = [
    "ALL",
    "DESIGN",
    "RAW_MATERIALS",
    "MANUFACTURING",
    "CHEMICALS",
    "WASTE",
    "DUE_DILIGENCE",
    "LABOUR",
    "EMISSIONS",
    "REPORTING",
    "RECYCLABLE",
    "GENERAL",
  ];

  const hasActiveFilters =
    selectedJurisdiction !== "ALL" ||
    selectedStatus !== "ALL" ||
    selectedType !== "ALL" ||
    selectedArea !== "ALL" ||
    selectedIndustry !== "ALL" ||
    selectedTag !== null;

  const renderDropdowns = (isMobile: boolean = false) => {
    const selectClass = isMobile
      ? "w-full appearance-none bg-white border border-[var(--border-dk)] hover:border-[var(--gold)] focus:border-[var(--gold)] rounded-[var(--r)] pl-3 pr-9 py-2.5 font-sans-ui text-sm text-[var(--ink)] font-medium outline-none transition-all cursor-pointer shadow-2xs"
      : "appearance-none bg-white border border-[var(--border-dk)] hover:border-[var(--gold)] focus:border-[var(--gold)] rounded-[var(--r)] pl-3 pr-8 py-1.5 font-sans-ui text-xs text-[var(--ink)] font-medium outline-none transition-all cursor-pointer shadow-2xs";

    const labelClass = isMobile
      ? "text-xs font-bold text-[var(--ink-mid)] uppercase tracking-wider block mb-1.5 font-sans-ui"
      : "sr-only";

    const wrapperClass = isMobile
      ? "space-y-4"
      : "flex flex-wrap items-center gap-3.5";

    return (
      <div className={wrapperClass}>
        {/* Jurisdiction */}
        <div className="relative group">
          <label className={labelClass}>Jurisdiction</label>
          <select
            value={selectedJurisdiction}
            onChange={(e) => setFilters({ jurisdiction: e.target.value as any })}
            className={selectClass}
          >
            <option value="ALL">All Jurisdictions</option>
            {jurisdictions.slice(1).map((j) => (
              <option key={j} value={j} className="bg-white text-[var(--ink)]">
                {j}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--gold)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform group-focus-within:rotate-180" />
        </div>

        {/* Type */}
        <div className="relative group">
          <label className={labelClass}>Regulation Type</label>
          <select
            value={selectedType}
            onChange={(e) => setFilters({ type: e.target.value as any })}
            className={selectClass}
          >
            <option value="ALL">All Types</option>
            {types.slice(1).map((t) => (
              <option key={t} value={t} className="bg-white text-[var(--ink)]">
                {t.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--gold)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform group-focus-within:rotate-180" />
        </div>

        {/* Status */}
        <div className="relative group">
          <label className={labelClass}>Regulatory Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setFilters({ status: e.target.value as any })}
            className={selectClass}
          >
            <option value="ALL">All Statuses</option>
            {statuses.slice(1).map((s) => (
              <option key={s} value={s} className="bg-white text-[var(--ink)]">
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--gold)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform group-focus-within:rotate-180" />
        </div>

        {/* Affected Area */}
        <div className="relative group">
          <label className={labelClass}>Affected Area</label>
          <select
            value={selectedArea}
            onChange={(e) => setFilters({ area: e.target.value as any })}
            className={selectClass}
          >
            <option value="ALL">All Affected Areas</option>
            {areas.slice(1).map((a) => (
              <option key={a} value={a} className="bg-white text-[var(--ink)]">
                {a.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--gold)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform group-focus-within:rotate-180" />
        </div>

        {/* Industry */}
        <div className="relative group">
          <label className={labelClass}>Industry Sector</label>
          <select
            value={selectedIndustry}
            onChange={(e) => setFilters({ industry: e.target.value as any })}
            className={selectClass}
          >
            <option value="ALL">All Industries</option>
            {industries.slice(1).map((i) => (
              <option key={i} value={i} className="bg-white text-[var(--ink)]">
                {i.charAt(0) + i.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--gold)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform group-focus-within:rotate-180" />
        </div>
      </div>
    );
  };

  return (
    <div className="relative">
      {/* Desktop Filter Panel */}
      <div className="hidden lg:flex items-center justify-between bg-gray-50 border border-[var(--border-dk)] rounded-[var(--r)] px-4 py-3 gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#5a6e5c]">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters</span>
        </div>
        {renderDropdowns(false)}
        <div>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-[var(--gold)] hover:text-[var(--gold-lt)] font-bold transition-colors duration-150 cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Mobile Filter Trigger */}
      <div className="lg:hidden flex justify-between items-center bg-gray-50 border border-[var(--border-dk)] rounded-[var(--r)] p-3">
        <button
          onClick={() => setIsOpenMobile(true)}
          className="flex items-center gap-2 text-xs font-semibold text-[#5a6e5c] w-full"
        >
          <Filter className="w-4 h-4" />
          <span>Filter Regulations {hasActiveFilters && "(Active)"}</span>
        </button>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-xs text-[var(--gold)] hover:text-[var(--gold-lt)] font-bold transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Mobile Filter Drawer / Modal */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-100 flex justify-end animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            onClick={() => setIsOpenMobile(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between p-6 animate-in slide-in-from-right duration-250">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-3">
                <span className="font-serif-display text-lg text-[var(--ink)]">Filter Panels</span>
                <button
                  onClick={() => setIsOpenMobile(false)}
                  className="text-gray-500 hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {renderDropdowns(true)}
            </div>

            <div className="pt-6 border-t border-[var(--border-dk)] space-y-2">
              <Button
                variant="primary"
                className="w-full justify-center text-center"
                onClick={() => setIsOpenMobile(false)}
              >
                Apply Filters
              </Button>
              {hasActiveFilters && (
                <Button
                  variant="secondary"
                  className="w-full justify-center text-center text-rose-700 hover:bg-rose-50"
                  onClick={() => {
                    clearFilters();
                    setIsOpenMobile(false);
                  }}
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
