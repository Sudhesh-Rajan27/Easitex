import React from "react";
import { Chip } from "../ui/Badge";
import { useKnowledgeStore } from "../../context/useKnowledgeStore";
import type { KnowledgeContentType } from "../../services/knowledgeService";

interface TypeOption {
  value: KnowledgeContentType | "ALL";
  label: string;
}

const TYPE_OPTIONS: TypeOption[] = [
  { value: "ALL", label: "All Content" },
  { value: "EDUCATIONAL_ARTICLE", label: "Educational Articles" },
  { value: "GUIDE", label: "Step-by-Step Guides" },
  { value: "FAQ", label: "FAQs" },
  { value: "GLOSSARY", label: "Glossary" },
  { value: "CASE_STUDY", label: "Case Studies" },
  { value: "CHECKLIST", label: "Checklists" },
];

export const ContentTypeFilter: React.FC = () => {
  const { selectedContentType, setFilters } = useKnowledgeStore();

  return (
    <div className="mb-6">
      <span className="text-[10px] font-bold tracking-wider uppercase text-[#5a6e5c] block mb-2">
        Filter by Resource Type
      </span>
      <div className="flex flex-wrap gap-2">
        {TYPE_OPTIONS.map((opt) => (
          <Chip
            key={opt.value}
            label={opt.label}
            active={selectedContentType === opt.value}
            onClick={() => setFilters({ contentType: opt.value })}
          />
        ))}
      </div>
    </div>
  );
};
