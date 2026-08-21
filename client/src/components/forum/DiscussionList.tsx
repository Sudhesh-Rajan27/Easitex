import React, { useEffect } from "react";
import { useForumStore } from "../../context/useForumStore";
import { DiscussionCard } from "./DiscussionCard";
import { SkeletonLoader, EmptyState, Pagination } from "../ui/CommonUI";
import { MessageSquare } from "lucide-react";

export const DiscussionList: React.FC = () => {
  const {
    posts,
    pagination,
    isLoading,
    fetchPosts,
    categoryFilter,
    searchQuery,
    setCategoryFilter,
    setSearchQuery,
    setActiveTab,
  } = useForumStore();

  useEffect(() => {
    fetchPosts(1);
  }, []);

  const isFiltered = categoryFilter !== "ALL" || searchQuery.trim() !== "";

  const handleClearFilters = () => {
    setCategoryFilter("ALL");
    setSearchQuery("");
  };

  if (isLoading) {
    return <SkeletonLoader variant="card" count={4} />;
  }

  if (posts.length === 0) {
    if (isFiltered) {
      return (
        <EmptyState
          title="No discussions match your search."
          description="Try removing your search keywords or clearing category filters to view all community discussions."
          actionText="Clear Filters"
          onAction={handleClearFilters}
          icon={<MessageSquare className="w-8 h-8" />}
        />
      );
    }

    return (
      <EmptyState
        title="No discussions yet"
        description="Start the conversation and share your question or experience with the EasiTex community."
        actionText="Create Discussion"
        onAction={() => setActiveTab("create")}
        icon={<MessageSquare className="w-8 h-8" />}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        {posts.map((post) => (
          <DiscussionCard key={post._id} post={post} />
        ))}
      </div>

      {/* Backend Pagination */}
      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={(page) => fetchPosts(page)}
      />
    </div>
  );
};
