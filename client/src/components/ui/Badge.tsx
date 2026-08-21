import React from "react";

export type BadgeVariant = "success" | "warning" | "danger" | "error" | "info" | "neutral";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = "neutral", className = "" }) => {
  const variantClass: Record<BadgeVariant, string> = {
    success: "badge-success",
    warning: "badge-warning",
    danger: "badge-danger",
    error: "badge-danger",
    info: "badge-info",
    neutral: "badge-neutral",
  };

  return <span className={`c-badge ${variantClass[variant]} ${className}`}>{children}</span>;
};

interface ChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export const Chip: React.FC<ChipProps> = ({ label, active = false, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors duration-150 cursor-pointer ${
        active
          ? "bg-[var(--gold)] text-[var(--ink)] border-[var(--gold)] font-semibold"
          : "bg-white text-[#5a6e5c] border-[var(--border-dk)] hover:bg-[rgba(122,158,126,0.1)]"
      }`}
    >
      {label}
    </button>
  );
};
