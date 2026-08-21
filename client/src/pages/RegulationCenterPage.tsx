import React, { useEffect } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// ── Components ──────────────────────────────────────────────────────────────
import { SectionHeader, Pagination } from "../components/ui/CommonUI";
import { RegulationHeader } from "../components/regulation/RegulationHeader";
import { RegulationSearch } from "../components/regulation/RegulationSearch";
import { RegulationFilters } from "../components/regulation/RegulationFilters";
import { RegulationCard } from "../components/regulation/RegulationCard";
import { RegulationGrid } from "../components/regulation/RegulationGrid";
import { RegulationOverview } from "../components/regulation/RegulationOverview";
import { RegulationApplicability } from "../components/regulation/RegulationApplicability";
import { RequirementList } from "../components/regulation/RequirementList";
import { AffectedAreas } from "../components/regulation/AffectedAreas";
import { OfficialSource } from "../components/regulation/OfficialSource";
import { RelatedRegulations } from "../components/regulation/RelatedRegulations";
import { RegulationAISupport } from "../components/regulation/RegulationAISupport";
import { RegulationSkeleton } from "../components/regulation/RegulationSkeleton";
import { RegulationEmptyState } from "../components/regulation/RegulationEmptyState";

// ── Store ───────────────────────────────────────────────────────────────────
import { useRegulationStore } from "../context/useRegulationStore";

export const RegulationCenterPage: React.FC = () => {
  const { regulationCode } = useParams<{ regulationCode?: string }>();
  const [searchParams] = useSearchParams();

  const {
    regulations,
    featuredRegulations,
    activeRegulation,
    relatedRegulations,
    currentPage,
    totalPages,
    isListLoading,
    isDetailLoading,
    isRelatedLoading,
    error,
    fetchRegulationByCode,
    fetchRelatedRegulations,
    setFilters,
    clearError,
  } = useRegulationStore();

  // If there's a regulationCode in the URL, load detail + related
  useEffect(() => {
    if (regulationCode) {
      fetchRegulationByCode(regulationCode);
      fetchRelatedRegulations(regulationCode);
    }
  }, [regulationCode, fetchRegulationByCode, fetchRelatedRegulations]);

  // If no code, load list with query parameters
  useEffect(() => {
    if (!regulationCode) {
      const searchParam = searchParams.get("search");
      const jurParam = searchParams.get("jurisdiction");
      const statParam = searchParams.get("status");

      setFilters({
        search: searchParam || "",
        jurisdiction: (jurParam as any) || "ALL",
        status: (statParam as any) || "ALL",
        page: 1,
      });
    }
  }, [regulationCode, searchParams, setFilters]);

  // ─────────────────────────────────────────────────
  //  Detail View
  // ─────────────────────────────────────────────────
  if (regulationCode) {
    if (isDetailLoading) {
      return (
        <div className="space-y-6 animate-in fade-in duration-200 p-1 sm:p-4">
          <RegulationSkeleton type="details" />
        </div>
      );
    }

    if (error || !activeRegulation) {
      return (
        <div className="space-y-6 animate-in fade-in duration-200 p-1 sm:p-4">
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-[var(--r)] text-sm flex items-center justify-between">
            <span>{error || "Regulation not found."}</span>
            <Link to="/regulations" className="font-semibold underline cursor-pointer">
              Back to List
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6 animate-in fade-in duration-200 p-1 sm:p-4">
        {/* Regulation Header Meta */}
        <RegulationHeader regulation={activeRegulation} />

        {/* Content Layout split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview & Markdown description */}
            <RegulationOverview
              summary={activeRegulation.summary}
              description={activeRegulation.description}
            />

            {/* Target Applicability Rules */}
            <RegulationApplicability applicability={activeRegulation.applicability} />

            {/* Key Requirements structured items */}
            <RequirementList requirements={activeRegulation.requirements} />
          </div>

          {/* Sidebar Info Column */}
          <div className="space-y-6">
            {/* Official Verifiable Source */}
            <OfficialSource source={activeRegulation.source} />

            {/* Transition to AI Assistant context prompt */}
            <RegulationAISupport regulation={activeRegulation} />

            {/* EasiTex Insights Link (UX transition) */}
            <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 space-y-3">
              <span className="text-[10px] font-bold text-[#5a6e5c] uppercase tracking-wider block font-sans-ui">
                Explanatory Articles
              </span>
              <p className="text-xs text-[var(--ink-mid)] leading-relaxed">
                Looking for educational summaries, guides, or case studies on sustainability topics?
              </p>
              <Link
                to={`/knowledge-hub?search=${activeRegulation.shortTitle || activeRegulation.regulationCode}`}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-[var(--border-dk)] hover:border-[var(--gold)] text-xs font-semibold rounded-[var(--r)] text-[var(--ink)] hover:text-[var(--gold)] transition-all duration-150"
              >
                Browse EasiTex Insights
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Affected Areas */}
            <AffectedAreas areas={activeRegulation.affectedAreas} />

            {/* Related Frameworks */}
            {isRelatedLoading ? (
              <RegulationSkeleton type="related" />
            ) : (
              <RelatedRegulations related={relatedRegulations} />
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────
  //  List View
  // ─────────────────────────────────────────────────
  const showEmptyState =
    !isListLoading && regulations.length === 0 && featuredRegulations.length === 0;

  const getEmptyStateType = () => {
    if (searchParams.get("search") || useRegulationStore.getState().searchQuery) return "search";
    return "filters";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 p-1 sm:p-4">
      {/* Page Title & Kicker */}
      <SectionHeader
        kicker="Regulatory Intel"
        title="Regulation Center"
        description="Explore sustainability and compliance regulations, their requirements, applicability and official sources."
      />

      {/* Global Error Notice if active */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-[var(--r)] text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={clearError} className="font-semibold underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Server-Side Search Panel (with Voice Search) */}
      <RegulationSearch />

      {/* Filter panel */}
      <RegulationFilters />

      {/* List content */}
      {isListLoading ? (
        <>
          {currentPage === 1 && <RegulationSkeleton type="featured" />}
          <RegulationSkeleton type="grid" />
        </>
      ) : showEmptyState ? (
        <RegulationEmptyState
          type={getEmptyStateType()}
          onClearFilters={() => useRegulationStore.getState().clearFilters()}
        />
      ) : (
        <>
          {/* Featured Sections (emphasizing PPWR at first position on Page 1) */}
          {currentPage === 1 && featuredRegulations.length > 0 && (
            <div className="space-y-4 mb-8">
              <h3 className="font-serif-display text-lg text-[var(--ink)] border-b border-[var(--border-dk)] pb-2">
                Featured Frameworks
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredRegulations.map((reg) => (
                  <RegulationCard key={reg._id} regulation={reg} isFeatured={true} />
                ))}
              </div>
            </div>
          )}

          {/* Main Grid View */}
          {regulations.length > 0 && (
            <div className="space-y-4">
              {currentPage === 1 && featuredRegulations.length > 0 && (
                <h3 className="font-serif-display text-lg text-[var(--ink)] border-b border-[var(--border-dk)] pb-2">
                  All Frameworks
                </h3>
              )}
              <RegulationGrid
                regulations={regulations}
                excludeIds={featuredRegulations.map((f) => f._id)}
              />
            </div>
          )}

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => setFilters({ page: p })}
          />
        </>
      )}
    </div>
  );
};
