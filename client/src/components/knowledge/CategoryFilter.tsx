import React from "react";
import { useKnowledgeStore } from "../../context/useKnowledgeStore";
import type { KnowledgeCategory } from "../../services/knowledgeService";

interface CategoryOption {
  value: KnowledgeCategory | "ALL";
  label: string;
}

const CATEGORY_OPTIONS: CategoryOption[] = [
  { value: "ALL", label: "All Categories" },
  { value: "SUSTAINABILITY", label: "Sustainability" },
  { value: "ESG", label: "ESG" },
  { value: "COMPLIANCE", label: "Compliance" },
  { value: "REGULATIONS", label: "Regulations" },
  { value: "LCA", label: "LCA" },
  { value: "DIGITAL_PRODUCT_PASSPORT", label: "Digital Product Passport" },
  { value: "TEXTILE_CERTIFICATIONS", label: "Textile Certifications" },
  { value: "CIRCULAR_ECONOMY", label: "Circular Economy" },
  { value: "SUPPLY_CHAIN", label: "Supply Chain" },
  { value: "GENERAL", label: "General" },
];

export const CategoryFilter: React.FC = () => {
  const { selectedCategory, setFilters } = useKnowledgeStore();

  return (
    <div className="mb-8 border-b border-[rgba(28,43,30,0.08)] pb-4">
      <span className="text-[10px] font-bold tracking-wider uppercase text-[#5a6e5c] block mb-2">
        Filter by Topic Category
      </span>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
        {CATEGORY_OPTIONS.map((cat) => {
          const isActive = selectedCategory === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => setFilters({ category: cat.value })}
              className={`px-3 py-1.5 rounded-[var(--r)] text-xs font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-[var(--ink)] text-[var(--cream)] shadow-xs"
                  : "text-[#5a6e5c] hover:bg-[rgba(28,43,30,0.04)] hover:text-[var(--ink)]"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
