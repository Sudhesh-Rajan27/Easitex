import React from "react";

export const KnowledgeHubSkeleton: React.FC<{ type?: "grid" | "featured" }> = ({
  type = "grid",
}) => {
  if (type === "featured") {
    return (
      <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden mb-10 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Cover image area */}
          <div className="lg:col-span-5 bg-gray-200 min-h-[220px] lg:min-h-[340px]" />
          
          {/* Details area */}
          <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="h-5 w-20 bg-gray-200 rounded" />
                <div className="h-5 w-28 bg-gray-200 rounded" />
              </div>
              <div className="h-8 w-3/4 bg-gray-200 rounded" />
              <div className="space-y-2">
                <div className="h-4 w-full bg-gray-200 rounded" />
                <div className="h-4 w-full bg-gray-200 rounded" />
                <div className="h-4 w-5/6 bg-gray-200 rounded" />
              </div>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-200" />
                <div className="space-y-1">
                  <div className="h-3 w-20 bg-gray-200 rounded" />
                  <div className="h-2 w-16 bg-gray-200 rounded" />
                </div>
              </div>
              <div className="h-4 w-24 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // default grid loading cards
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden flex flex-col h-full animate-pulse"
        >
          {/* Cover image area */}
          <div className="bg-gray-200 aspect-video w-full" />

          {/* Details area */}
          <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div className="h-5 w-16 bg-gray-200 rounded" />
                <div className="h-3 w-12 bg-gray-200 rounded" />
              </div>
              <div className="h-6 w-5/6 bg-gray-200 rounded" />
              <div className="space-y-2">
                <div className="h-3 w-full bg-gray-200 rounded" />
                <div className="h-3 w-full bg-gray-200 rounded" />
                <div className="h-3 w-2/3 bg-gray-200 rounded" />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div className="h-3 w-16 bg-gray-200 rounded" />
              <div className="h-3 w-10 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
