import React, { useState } from "react";
import { Search, X } from "lucide-react";
import { useForumStore } from "../../context/useForumStore";

export const ForumSearch: React.FC = () => {
  const { searchQuery, searchPosts } = useForumStore();
  const [val, setVal] = useState(searchQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchPosts(val);
  };

  const handleClear = () => {
    setVal("");
    searchPosts("");
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex-1">
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--sage)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="Search discussions by title, content, or tags (e.g. ESPR, LCA, GOTS)..."
          className="w-full pl-10 pr-9 py-2.5 bg-white border border-[var(--border-dk)] focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20 rounded-[var(--r-lg)] text-xs text-[var(--ink)] placeholder:text-[#8a9e8c] font-sans-ui transition-all"
        />
        {val && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a6e5c] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </form>
  );
};
