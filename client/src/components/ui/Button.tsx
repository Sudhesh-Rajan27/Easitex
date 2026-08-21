import React from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline" | "sm";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size,
  isLoading = false,
  icon,
  className = "",
  disabled,
  ...props
}) => {
  const baseStyle =
    "inline-flex items-center justify-center font-medium font-sans-ui transition-all duration-150 focus:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

  const sizeStyle = size === "sm" ? "px-3 py-1.5 text-xs" : size === "lg" ? "px-6 py-3.5 text-sm" : "";

  const variantStyles: Record<ButtonVariant, string> = {
    primary:
      "px-6 py-3 bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] font-semibold rounded-[var(--r)] shadow-xs hover:-translate-y-0.5",
    secondary:
      "px-6 py-3 bg-transparent hover:bg-[rgba(28,43,30,0.06)] text-[var(--ink)] border-1.5 border-[var(--ink)] rounded-[var(--r)]",
    outline:
      "px-4 py-2 bg-transparent border border-[var(--border-dk)] text-[var(--ink)] hover:bg-[var(--cream)] rounded-[var(--r)] text-xs",
    ghost:
      "px-6 py-3 bg-transparent hover:bg-[rgba(122,158,126,0.1)] text-[var(--sage)] border-1.5 border-[var(--sage)] rounded-[var(--r)]",
    danger:
      "px-6 py-3 bg-[#C0392B] hover:bg-[#a93226] text-white font-semibold rounded-[var(--r)] border-none",
    sm:
      "px-4 py-2 bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] font-semibold text-xs rounded-[var(--r)]",
  };

  return (
    <button
      className={`${baseStyle} ${variantStyles[variant]} ${sizeStyle} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : icon ? (
        <span className="mr-2">{icon}</span>
      ) : null}
      {children}
    </button>
  );
};
