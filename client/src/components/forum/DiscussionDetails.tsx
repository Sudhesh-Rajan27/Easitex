import React from "react";
import { useForumStore } from "../../context/useForumStore";
import { useAuthStore } from "../../context/useAuthStore";
import { CommentSection } from "./CommentSection";
import { Badge } from "../ui/Badge";
import { SkeletonLoader } from "../ui/CommonUI";
import {
  ArrowLeft,
  Heart,
  Eye,
  User,
  Tag,
  Clock,
  Edit2,
  Trash2,
  ShieldAlert,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { Button } from "../ui/Button";

export const DiscussionDetails: React.FC = () => {
  const { user } = useAuthStore();
  const {
    selectedPost,
    selectedPostLiked,
    isDetailLoading,
    toggleLikePost,
    openReportModal,
    openDeleteModal,
    setActiveTab,
    hideAdminPost,
  } = useForumStore();

  if (isDetailLoading || !selectedPost) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <SkeletonLoader variant="card" count={2} />
      </div>
    );
  }

  const isAuthor = user?.id === selectedPost.authorId?._id;
  const isAdmin = user?.role === "ADMIN";

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const getCategoryBadgeVariant = (cat: string) => {
    switch (cat) {
      case "REGULATIONS":
        return "info";
      case "COMPLIANCE":
        return "warning";
      case "LCA":
        return "success";
      case "DIGITAL_PRODUCT_PASSPORT":
        return "info";
      default:
        return "neutral";
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Back Link */}
      <button
        onClick={() => setActiveTab("feed")}
        className="inline-flex items-center gap-1.5 text-xs text-[#5a6e5c] hover:text-[var(--ink)] font-medium transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Discussions</span>
      </button>

      {/* Main Post Card */}
      <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 sm:p-8 space-y-6 shadow-xs">
        {/* Post Header */}
        <div className="space-y-4 pb-4 border-b border-[var(--border-dk)]">
          <div className="flex items-center justify-between gap-2">
            <Badge variant={getCategoryBadgeVariant(selectedPost.category)}>
              {selectedPost.category.replace(/_/g, " ")}
            </Badge>

            {selectedPost.status === "HIDDEN" && (
              <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                [Hidden Content]
              </span>
            )}
          </div>

          <h1 className="font-serif-display text-2xl sm:text-3xl text-[var(--ink)] leading-snug">
            {selectedPost.title}
          </h1>

          {/* Author info & metadata */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[var(--cream)] text-[var(--ink)] border border-[var(--border-dk)] flex items-center justify-center font-bold text-xs shrink-0">
                {selectedPost.authorId?.profileImage ? (
                  <img
                    src={selectedPost.authorId.profileImage}
                    alt="Author"
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4 text-[var(--sage)]" />
                )}
              </div>

              <div>
                <div className="flex items-center flex-wrap gap-2">
                  <span className="text-xs font-semibold text-[var(--ink)] font-sans-ui">
                    {selectedPost.authorId?.fullName ||
                      selectedPost.authorId?.name ||
                      "Anonymous Member"}
                  </span>
                  {selectedPost.authorId?.role && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-[var(--cream)] text-[var(--sage)] border border-[var(--border-dk)]">
                      {selectedPost.authorId.role}
                    </span>
                  )}
                  {selectedPost.authorId?.canContribute && (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <ShieldCheck className="w-2.5 h-2.5" /> Verified Contributor
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#5a6e5c]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[var(--sage)]" />
                    {formatDate(selectedPost.createdAt)}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3 text-[var(--sage)]" />
                    {selectedPost.viewsCount} views
                  </span>
                </div>
              </div>
            </div>

            {/* Author/Admin controls */}
            <div className="flex items-center gap-2">
              {isAuthor && (
                <Button
                  variant="secondary"
                  onClick={() => setActiveTab("edit", selectedPost)}
                  className="!py-1.5 !px-3 text-xs"
                  icon={<Edit2 className="w-3.5 h-3.5" />}
                >
                  Edit
                </Button>
              )}

              {(isAuthor || isAdmin) && (
                <Button
                  variant="secondary"
                  onClick={() => openDeleteModal("POST", selectedPost._id)}
                  className="!py-1.5 !px-3 text-xs text-rose-700 hover:bg-rose-50"
                  icon={<Trash2 className="w-3.5 h-3.5" />}
                >
                  Delete
                </Button>
              )}

              {isAdmin && selectedPost.status === "PUBLISHED" && (
                <Button
                  variant="secondary"
                  onClick={() => hideAdminPost(selectedPost._id)}
                  className="!py-1.5 !px-3 text-xs text-amber-800"
                  icon={<EyeOff className="w-3.5 h-3.5" />}
                >
                  Hide
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Post Content */}
        <div className="text-sm text-[#2b3a2d] leading-relaxed space-y-4 whitespace-pre-line font-sans-ui">
          {selectedPost.content}
        </div>

        {/* Tags */}
        {selectedPost.tags && selectedPost.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-dk)]">
            {selectedPost.tags.map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sage)] bg-[var(--cream)] px-2.5 py-1 rounded-full border border-[var(--border-dk)]"
              >
                <Tag className="w-3 h-3 text-[var(--gold)]" />
                <span>#{tag}</span>
              </span>
            ))}
          </div>
        )}

        {/* Post Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-[var(--border-dk)]">
          <button
            onClick={() => toggleLikePost(selectedPost)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-[var(--r)] border text-xs font-semibold transition-all cursor-pointer ${
              selectedPostLiked
                ? "bg-rose-50 text-rose-700 border-rose-300 shadow-2xs"
                : "bg-white text-[var(--ink)] border-[var(--border-dk)] hover:border-rose-300"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                selectedPostLiked ? "fill-rose-600 text-rose-600" : ""
              }`}
            />
            <span>{selectedPost.likesCount} Likes</span>
          </button>

          <button
            onClick={() => openReportModal("POST", selectedPost._id)}
            className="inline-flex items-center gap-1.5 text-xs text-[#5a6e5c] hover:text-amber-700 transition-colors cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Report Discussion</span>
          </button>
        </div>
      </div>

      {/* Integrated Comments Section */}
      <CommentSection postId={selectedPost._id} />
    </div>
  );
};
