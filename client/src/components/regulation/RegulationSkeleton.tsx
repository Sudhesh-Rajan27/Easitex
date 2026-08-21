import React from "react";

interface RegulationSkeletonProps {
  type?: "featured" | "grid" | "details" | "requirements" | "related";
}

export const RegulationSkeleton: React.FC<RegulationSkeletonProps> = ({
  type = "grid",
}) => {
  if (type === "featured") {
    return (
      <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 mb-8 flex flex-col md:flex-row gap-6 animate-pulse">
        <div className="md:w-1/3 aspect-video bg-gray-200 rounded-[var(--r)] animate-shimmer" />
        <div className="flex-1 space-y-4 py-1">
          <div className="h-4 bg-gray-200 rounded-full w-1/4 animate-shimmer" />
          <div className="h-6 bg-gray-200 rounded-full w-3/4 animate-shimmer" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded-full w-full animate-shimmer" />
            <div className="h-4 bg-gray-200 rounded-full w-5/6 animate-shimmer" />
          </div>
          <div className="flex gap-2 pt-2">
            <div className="h-6 bg-gray-200 rounded-full w-16 animate-shimmer" />
            <div className="h-6 bg-gray-200 rounded-full w-24 animate-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  if (type === "details") {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 space-y-4">
          <div className="h-4 bg-gray-200 rounded-full w-1/6 animate-shimmer" />
          <div className="h-8 bg-gray-200 rounded-full w-1/2 animate-shimmer" />
          <div className="flex gap-4">
            <div className="h-6 bg-gray-200 rounded-full w-24 animate-shimmer" />
            <div className="h-6 bg-gray-200 rounded-full w-20 animate-shimmer" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 space-y-4">
              <div className="h-6 bg-gray-200 rounded-full w-1/4 animate-shimmer" />
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded-full w-full animate-shimmer" />
                <div className="h-4 bg-gray-200 rounded-full w-full animate-shimmer" />
                <div className="h-4 bg-gray-200 rounded-full w-3/4 animate-shimmer" />
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 space-y-4">
              <div className="h-6 bg-gray-200 rounded-full w-1/2 animate-shimmer" />
              <div className="h-4 bg-gray-200 rounded-full w-full animate-shimmer" />
              <div className="h-4 bg-gray-200 rounded-full w-5/6 animate-shimmer" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "requirements") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 space-y-3">
            <div className="h-5 bg-gray-200 rounded-full w-2/3 animate-shimmer" />
            <div className="h-4 bg-gray-200 rounded-full w-full animate-shimmer" />
            <div className="h-4 bg-gray-200 rounded-full w-5/6 animate-shimmer" />
            <div className="flex justify-between items-center pt-2">
              <div className="h-5 bg-gray-200 rounded-full w-20 animate-shimmer" />
              <div className="h-5 bg-gray-200 rounded-full w-16 animate-shimmer" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "related") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-pulse">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-4 space-y-2">
            <div className="h-4 bg-gray-200 rounded-full w-1/4 animate-shimmer" />
            <div className="h-5 bg-gray-200 rounded-full w-3/4 animate-shimmer" />
            <div className="h-4 bg-gray-200 rounded-full w-2/3 animate-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-xs flex flex-col h-full">
          <div className="aspect-video bg-gray-200 animate-shimmer" />
          <div className="p-5 flex-1 space-y-4">
            <div className="flex justify-between">
              <div className="h-5 bg-gray-200 rounded-full w-20 animate-shimmer" />
              <div className="h-5 bg-gray-200 rounded-full w-12 animate-shimmer" />
            </div>
            <div className="h-5 bg-gray-200 rounded-full w-3/4 animate-shimmer" />
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded-full w-full animate-shimmer" />
              <div className="h-4 bg-gray-200 rounded-full w-5/6 animate-shimmer" />
            </div>
            <div className="flex gap-2 pt-2">
              <div className="h-5 bg-gray-200 rounded-full w-16 animate-shimmer" />
              <div className="h-5 bg-gray-200 rounded-full w-16 animate-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
