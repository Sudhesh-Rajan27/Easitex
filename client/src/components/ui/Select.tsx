import React, { forwardRef } from "react";
import { ChevronDown } from "lucide-react";

interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  required?: boolean;
  error?: string;
  hint?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, required, error, hint, className = "", id, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={selectId} className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c] flex items-center gap-1 font-sans-ui">
            {label}
            {required && <span className="text-rose-600 font-bold">*</span>}
          </label>
        )}
        <div className="relative group w-full">
          <select
            ref={ref}
            id={selectId}
            className={`w-full appearance-none pl-3.5 pr-10 py-2.5 bg-white border ${
              error
                ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                : "border-[var(--border-dk)] hover:border-[var(--gold)] focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20"
            } rounded-[var(--r)] font-sans-ui text-sm text-[var(--ink)] font-medium outline-none transition-all duration-200 cursor-pointer shadow-2xs ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-white text-[var(--ink)] py-2 font-sans-ui">
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--gold)] transition-transform duration-200 group-focus-within:rotate-180">
            <ChevronDown className="w-4 h-4 text-[var(--gold)]" />
          </div>
        </div>
        {error && <p className="text-xs font-medium text-rose-600 animate-in fade-in">{error}</p>}
        {hint && !error && <p className="text-[11px] text-[#8a9e8c] font-sans-ui">{hint}</p>}
      </div>
    );
  }
);
Select.displayName = "Select";
