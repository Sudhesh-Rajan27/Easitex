import React, { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, required, hint, error, className = "", id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c] flex items-center gap-1">
            {label}
            {required && <span className="text-[var(--danger)]">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`w-full px-3.5 py-2.5 bg-white border-1.5 ${
            error ? "border-[var(--danger)] text-[var(--danger)]" : "border-[var(--border-dk)] text-[var(--ink)]"
          } rounded-[var(--r)] font-sans-ui text-sm outline-none transition-colors duration-150 focus:border-[var(--sage)] ${className}`}
          {...props}
        />
        {hint && !error && <p className="text-xs text-[#5a6e5c]">{hint}</p>}
        {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";
