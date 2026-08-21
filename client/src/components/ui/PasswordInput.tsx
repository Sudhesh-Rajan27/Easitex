import React, { useState, forwardRef } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ label, required, hint, error, className = "", id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c] flex items-center gap-1">
            {label}
            {required && <span className="text-[var(--danger)]">*</span>}
          </label>
        )}
        <div className="relative w-full">
          <input
            ref={ref}
            id={inputId}
            type={showPassword ? "text" : "password"}
            className={`w-full pl-3.5 pr-10 py-2.5 bg-white border-1.5 ${
              error ? "border-[var(--danger)] text-[var(--danger)]" : "border-[var(--border-dk)] text-[var(--ink)]"
            } rounded-[var(--r)] font-sans-ui text-sm outline-none transition-colors duration-150 focus:border-[var(--sage)] ${className}`}
            {...props}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a6e5c] hover:text-[var(--ink)] focus:outline-none"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {hint && !error && <p className="text-xs text-[#5a6e5c]">{hint}</p>}
        {error && <p className="text-xs font-medium text-[var(--danger)]">{error}</p>}
      </div>
    );
  }
);
PasswordInput.displayName = "PasswordInput";
