import React from "react";
import { BookX, RotateCcw } from "lucide-react";
import { Button } from "../ui/Button";
import { useKnowledgeStore } from "../../context/useKnowledgeStore";

export const KnowledgeHubEmptyState: React.FC = () => {
  const { searchQuery, selectedCategory, selectedContentType, clearFilters } =
    useKnowledgeStore();

  const isFiltering =
    searchQuery !== "" ||
    selectedCategory !== "ALL" ||
    selectedContentType !== "ALL";

  const title = isFiltering
    ? "No resources found"
    : "Knowledge Hub is currently being updated.";

  const description = isFiltering
    ? "We couldn't find any sustainability resources matching your current search or filter criteria. Try adjusting them."
    : "Please check back soon. Our compliance and sustainability experts are preparing authoritative guides and articles.";

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] my-8">
      <div className="w-16 h-16 rounded-full bg-[rgba(201,168,76,0.1)] text-[var(--gold)] flex items-center justify-center mb-5">
        <BookX className="w-7 h-7" />
      </div>
      <h3 className="font-serif-display text-xl text-[var(--ink)] mb-2">{title}</h3>
      <p className="text-sm text-[#5a6e5c] max-w-md mb-6 leading-relaxed">
        {description}
      </p>
      {isFiltering && (
        <Button
          variant="secondary"
          onClick={clearFilters}
          className="inline-flex items-center gap-1.5 text-xs font-semibold"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Search & Filters
        </Button>
      )}
    </div>
  );
};
