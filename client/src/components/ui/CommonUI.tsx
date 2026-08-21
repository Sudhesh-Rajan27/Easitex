import React from "react";
import { FolderOpen, Loader2 } from "lucide-react";
import { Button } from "./Button";

export const SkeletonLoader: React.FC<{ variant?: "card" | "line" | "table"; count?: number }> = ({
  variant = "line",
  count = 1,
}) => {
  return (
    <div className="flex flex-col gap-3 w-full">
      {Array.from({ length: count }).map((_, i) => (
        <React.Fragment key={i}>
          {variant === "card" && (
            <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] flex flex-col gap-3">
              <div className="h-20 rounded-[var(--r)] animate-shimmer" />
              <div className="h-4 w-3/4 rounded-full animate-shimmer" />
              <div className="h-4 w-1/2 rounded-full animate-shimmer" />
            </div>
          )}
          {variant === "line" && (
            <div className="h-4 w-full rounded-full animate-shimmer" />
          )}
          {variant === "table" && (
            <div className="h-12 w-full rounded-[var(--r)] animate-shimmer" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] my-6">
      <div className="w-16 h-16 rounded-full bg-[rgba(122,158,126,0.12)] text-[var(--sage)] flex items-center justify-center mb-4">
        {icon || <FolderOpen className="w-8 h-8" />}
      </div>
      <h4 className="font-serif-display text-xl text-[var(--ink)] mb-2">{title}</h4>
      <p className="text-sm text-[#5a6e5c] max-w-md mb-6 leading-relaxed">{description}</p>
      {actionText && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};

export const Spinner: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = "" }) => (
  <Loader2 className={`animate-spin text-[var(--gold)] ${className}`} style={{ width: size, height: size }} />
);

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-4 border-t border-[var(--border-dk)]">
      <p className="text-xs text-[#5a6e5c]">
        Page <span className="font-semibold text-[var(--ink)]">{currentPage}</span> of{" "}
        <span className="font-semibold text-[var(--ink)]">{totalPages}</span>
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          className="!py-1.5 !px-3 text-xs"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          className="!py-1.5 !px-3 text-xs"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

interface SectionHeaderProps {
  kicker?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ kicker, title, description, action }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[var(--border-dk)]">
      <div>
        {kicker && (
          <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)] block mb-1">
            {kicker}
          </span>
        )}
        <h1 className="font-serif-display text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">{title}</h1>
        {description && <p className="text-sm text-[#5a6e5c] mt-1 max-w-2xl">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};
