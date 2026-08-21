import React from "react";
import { Search, X } from "lucide-react";

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBox: React.FC<SearchBoxProps> = ({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
}) => {
  return (
    <div className={`relative flex items-center w-full max-w-sm ${className}`}>
      <Search className="absolute left-3 w-4 h-4 text-[#5a6e5c]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 bg-white border-1.5 border-[var(--border-dk)] rounded-[var(--r)] font-sans-ui text-sm text-[var(--ink)] outline-none transition-all duration-150 focus:border-[var(--sage)] focus:shadow-xs"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-2.5 text-[#5a6e5c] hover:text-[var(--ink)]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
