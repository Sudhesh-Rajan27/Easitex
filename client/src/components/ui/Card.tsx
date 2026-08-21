import React from "react";

interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  className?: string;
  headerAction?: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export const Card: React.FC<CardProps> = ({ children, title, subtitle, className = "", headerAction, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 shadow-xs transition-shadow duration-200 hover:shadow-md ${className}`}
    >
      {(title || headerAction) && (
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border-dk)]">
          <div>
            {title && <h3 className="font-serif-display text-lg text-[var(--ink)] tracking-tight">{title}</h3>}
            {subtitle && <p className="text-xs text-[#5a6e5c] mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      {children}
    </div>
  );
};
