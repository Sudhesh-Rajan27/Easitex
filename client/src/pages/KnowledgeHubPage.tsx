import React, { useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { KnowledgeHubHeader } from "../components/knowledge/KnowledgeHubHeader";
import { KnowledgeSearch } from "../components/knowledge/KnowledgeSearch";
import { ContentTypeFilter } from "../components/knowledge/ContentTypeFilter";
import { CategoryFilter } from "../components/knowledge/CategoryFilter";
import { FeaturedArticle } from "../components/knowledge/FeaturedArticle";
import { ArticleGrid } from "../components/knowledge/ArticleGrid";
import { ArticleDetails } from "../components/knowledge/ArticleDetails";
import { KnowledgeHubEmptyState } from "../components/knowledge/KnowledgeHubEmptyState";
import { KnowledgeHubSkeleton } from "../components/knowledge/KnowledgeHubSkeleton";
import { Pagination } from "../components/ui/CommonUI";
import { useKnowledgeStore } from "../context/useKnowledgeStore";

export const KnowledgeHubPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();

  const {
    articles,
    featuredArticle,
    currentPage,
    totalPages,
    isListLoading,
    error,
    fetchArticleBySlug,
    setFilters,
    clearError,
  } = useKnowledgeStore();

  // If there's a slug, load the specific article details
  useEffect(() => {
    if (slug) {
      fetchArticleBySlug(slug);
    }
  }, [slug, fetchArticleBySlug]);

  // If there's no slug, initialize listing with optional search params from URL
  useEffect(() => {
    if (!slug) {
      const typeParam = searchParams.get("contentType");
      const catParam = searchParams.get("category");
      const searchParam = searchParams.get("search");

      setFilters({
        contentType: (typeParam as any) || "ALL",
        category: (catParam as any) || "ALL",
        search: searchParam || "",
        page: 1,
      });
    }
  }, [slug, searchParams, setFilters]);

  // Render detail page if slug is present in URL
  if (slug) {
    return (
      <div className="space-y-6 animate-in fade-in duration-200 p-1 sm:p-4">
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-[var(--r)] text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={clearError} className="font-semibold underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}
        <ArticleDetails />
      </div>
    );
  }

  const showEmptyState = !isListLoading && articles.length === 0 && !featuredArticle;

  return (
    <div className="space-y-6 animate-in fade-in duration-200 p-1 sm:p-4">
      {/* Dynamic Knowledge Hub Header Section */}
      <KnowledgeHubHeader />

      {/* Global Error Notice if active */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-[var(--r)] text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={clearError} className="font-semibold underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Sort Panel */}
      <KnowledgeSearch />

      {/* Navigation Filters */}
      <ContentTypeFilter />
      <CategoryFilter />

      {/* Resource Listings */}
      {isListLoading ? (
        <>
          {currentPage === 1 && <KnowledgeHubSkeleton type="featured" />}
          <KnowledgeHubSkeleton type="grid" />
        </>
      ) : showEmptyState ? (
        <KnowledgeHubEmptyState />
      ) : (
        <>
          {/* Featured Card */}
          {currentPage === 1 && featuredArticle && (
            <FeaturedArticle article={featuredArticle} />
          )}

          {/* Grid Layout of Articles */}
          {articles.length > 0 && <ArticleGrid articles={articles} />}

          {/* Pagination Footer */}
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
