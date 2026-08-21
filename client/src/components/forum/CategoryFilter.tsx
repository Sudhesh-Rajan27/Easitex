import React from "react";
import { useForumStore } from "../../context/useForumStore";

export const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "ALL" },
  { label: "General", value: "GENERAL" },
  { label: "Sustainability", value: "SUSTAINABILITY" },
  { label: "Compliance", value: "COMPLIANCE" },
  { label: "Regulations", value: "REGULATIONS" },
  { label: "LCA", value: "LCA" },
  { label: "Digital Product Passport", value: "DIGITAL_PRODUCT_PASSPORT" },
  { label: "Certifications", value: "CERTIFICATIONS" },
  { label: "ESG", value: "ESG" },
  { label: "Other", value: "OTHER" },
];

export const CategoryFilter: React.FC = () => {
  const { categoryFilter, setCategoryFilter } = useForumStore();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
      {CATEGORY_OPTIONS.map((cat) => {
        const isActive = categoryFilter === cat.value;
        return (
          <button
            key={cat.value}
            onClick={() => setCategoryFilter(cat.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
              isActive
                ? "bg-[var(--ink)] text-[var(--gold)] font-semibold shadow-xs"
                : "bg-white text-[#5a6e5c] hover:text-[var(--ink)] border border-[var(--border-dk)] hover:border-[var(--sage)]"
            }`}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
};
