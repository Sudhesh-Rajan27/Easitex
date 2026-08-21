import React, { useState, useEffect } from "react";
import { X, ArrowUpDown } from "lucide-react";
import { SearchBox } from "../ui/SearchBox";
import { useRegulationStore } from "../../context/useRegulationStore";

export const RegulationSearch: React.FC = () => {
  const {
    searchQuery,
    selectedJurisdiction,
    selectedStatus,
    selectedType,
    selectedArea,
    selectedIndustry,
    selectedTag,
    sortOption,
    totalRegulations,
    setFilters,
    clearFilters,
    isListLoading,
  } = useRegulationStore();

  const [localSearch, setLocalSearch] = useState(searchQuery);

  // Sync state if searchQuery changes from store
  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Debounce search input to avoid API spam
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== searchQuery) {
        setFilters({ search: localSearch });
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [localSearch, setFilters, searchQuery]);

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedJurisdiction !== "ALL" ||
    selectedStatus !== "ALL" ||
    selectedType !== "ALL" ||
    selectedArea !== "ALL" ||
    selectedIndustry !== "ALL" ||
    selectedTag !== "";

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 mb-6 flex flex-col gap-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search field */}
        <div className="flex-1">
          <SearchBox
            value={localSearch}
            onChange={setLocalSearch}
            placeholder="Search regulations (e.g. PPWR, packaging, recyclability)..."
            className="!max-w-none w-full"
          />
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2 self-end md:self-auto min-w-[200px]">
          <ArrowUpDown className="w-4 h-4 text-[#5a6e5c]" />
          <span className="text-xs text-[#5a6e5c] whitespace-nowrap font-medium">Sort by</span>
          <select
            value={sortOption}
            onChange={(e) => setFilters({ sort: e.target.value as any })}
            className="flex-1 bg-white border border-[var(--border-dk)] rounded-[var(--r)] px-3 py-1.5 font-sans-ui text-sm text-[var(--ink)] focus:border-[var(--sage)] outline-none cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Active filters and results count */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[rgba(28,43,30,0.06)]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-[#5a6e5c]">
            {isListLoading ? (
              "Searching..."
            ) : (
              <>
                Showing <span className="font-semibold text-[var(--ink)]">{totalRegulations}</span> regulation{totalRegulations === 1 ? "" : "s"}
              </>
            )}
          </span>

          {/* Active Filter Chips */}
          {selectedJurisdiction !== "ALL" && (
            <span className="inline-flex items-center gap-1 bg-[rgba(122,158,126,0.1)] text-[var(--sage)] text-[10px] font-bold px-2 py-0.5 rounded-[var(--r)]">
              Jurisdiction: {selectedJurisdiction}
              <button
                type="button"
                onClick={() => setFilters({ jurisdiction: "ALL" })}
                className="hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedType !== "ALL" && (
            <span className="inline-flex items-center gap-1 bg-[rgba(201,168,76,0.1)] text-[var(--gold)] text-[10px] font-bold px-2 py-0.5 rounded-[var(--r)]">
              Type: {selectedType.replace(/_/g, " ")}
              <button
                type="button"
                onClick={() => setFilters({ type: "ALL" })}
                className="hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedStatus !== "ALL" && (
            <span className="inline-flex items-center gap-1 bg-[rgba(39,174,96,0.1)] text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-[var(--r)]">
              Status: {selectedStatus}
              <button
                type="button"
                onClick={() => setFilters({ status: "ALL" })}
                className="hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedArea !== "ALL" && (
            <span className="inline-flex items-center gap-1 bg-indigo-55 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-[var(--r)]">
              Area: {selectedArea.replace(/_/g, " ")}
              <button
                type="button"
                onClick={() => setFilters({ area: "ALL" })}
                className="hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedIndustry !== "ALL" && (
            <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-[var(--r)]">
              Industry: {selectedIndustry}
              <button
                type="button"
                onClick={() => setFilters({ industry: "ALL" })}
                className="hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {searchQuery && (
            <span className="inline-flex items-center gap-1 bg-[rgba(28,43,30,0.05)] text-[var(--ink)] text-[10px] font-bold px-2 py-0.5 rounded-[var(--r)]">
              Query: "{searchQuery}"
              <button
                type="button"
                onClick={() => setLocalSearch("")}
                className="hover:text-red-600 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>

        {/* Clear Filters Link */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs text-[var(--gold)] hover:text-[var(--gold-lt)] font-semibold transition-colors duration-150 cursor-pointer"
          >
            Clear all filters
          </button>
        )}
      </div>
    </div>
  );
};
