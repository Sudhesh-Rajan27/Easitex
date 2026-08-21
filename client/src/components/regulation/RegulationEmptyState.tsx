import React from "react";
import { FolderOpen, XCircle } from "lucide-react";
import { Button } from "../ui/Button";

interface RegulationEmptyStateProps {
  type?: "empty" | "filters" | "search";
  onClearFilters?: () => void;
}

export const RegulationEmptyState: React.FC<RegulationEmptyStateProps> = ({
  type = "empty",
  onClearFilters,
}) => {
  const config = {
    empty: {
      title: "No regulations found",
      description: "There are currently no compliance regulations loaded in the Regulation Center database.",
      showButton: false,
      icon: <FolderOpen className="w-8 h-8 text-[var(--sage)]" />,
    },
    filters: {
      title: "No matching regulations",
      description: "No regulations match your selected filters. Try broadening your selection or clearing active filters.",
      showButton: true,
      icon: <XCircle className="w-8 h-8 text-[var(--gold)]" />,
    },
    search: {
      title: "No search results",
      description: "No regulations were found matching your search query. Try checking spelling or searching for another term.",
      showButton: true,
      icon: <FolderOpen className="w-8 h-8 text-[#5a6e5c]" />,
    },
  }[type];

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] my-6">
      <div className="w-16 h-16 rounded-full bg-[rgba(122,158,126,0.1)] flex items-center justify-center mb-4">
        {config.icon}
      </div>
      <h4 className="font-serif-display text-lg md:text-xl text-[var(--ink)] mb-2">{config.title}</h4>
      <p className="text-xs md:text-sm text-[#5a6e5c] max-w-md mb-6 leading-relaxed">
        {config.description}
      </p>
      {config.showButton && onClearFilters && (
        <Button variant="primary" onClick={onClearFilters}>
          Clear Filters
        </Button>
      )}
    </div>
  );
};
