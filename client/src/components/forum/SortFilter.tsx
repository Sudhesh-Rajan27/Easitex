import React from "react";
import { useForumStore } from "../../context/useForumStore";
import type { SortOption } from "../../services/forumService";
import { ArrowUpDown } from "lucide-react";

export const SortFilter: React.FC = () => {
  const { sortOption, setSortOption } = useForumStore();

  const options: { label: string; value: SortOption }[] = [
    { label: "Latest", value: "Latest" },
    { label: "Most Liked", value: "Most Liked" },
    { label: "Most Discussed", value: "Most Discussed" },
    { label: "Most Viewed", value: "Most Viewed" },
  ];

  return (
    <div className="flex items-center gap-2">
      <ArrowUpDown className="w-3.5 h-3.5 text-[var(--sage)]" />
      <span className="text-xs font-medium text-[#5a6e5c]">Sort:</span>
      <select
        value={sortOption}
        onChange={(e) => setSortOption(e.target.value as SortOption)}
        className="text-xs font-semibold text-[var(--ink)] bg-white border border-[var(--border-dk)] rounded-[var(--r)] px-2.5 py-1.5 focus:outline-none focus:border-[var(--gold)] cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};
