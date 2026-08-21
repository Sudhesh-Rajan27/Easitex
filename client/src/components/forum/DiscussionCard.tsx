import React from "react";
import type { ForumPost } from "../../services/forumService";
import { useAuthStore } from "../../context/useAuthStore";
import { useForumStore } from "../../context/useForumStore";
import {
  Heart,
  MessageSquare,
  Eye,
  User,
  Tag,
  Clock,
  ArrowRight,
  ShieldAlert,
  Edit2,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "../ui/Badge";

interface DiscussionCardProps {
  post: ForumPost;
}

export const DiscussionCard: React.FC<DiscussionCardProps> = ({ post }) => {
  const { user } = useAuthStore();
  const {
    fetchPostDetails,
    toggleLikePost,
    openReportModal,
    openDeleteModal,
    setActiveTab,
  } = useForumStore();

  const author = post.author || post.authorId;
  const isAuthor = user?.id === author?._id;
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
    <div
      onClick={() => fetchPostDetails(post._id)}
      className="p-5 bg-white border border-[var(--border-dk)] hover:border-[var(--gold)] rounded-[var(--r-lg)] shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between space-y-4"
    >
      <div className="space-y-3">
        {/* Header: Author info & Category */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[var(--cream)] text-[var(--ink)] border border-[var(--border-dk)] flex items-center justify-center font-bold text-xs shrink-0">
              {author?.profileImage ? (
                <img
                  src={author.profileImage}
                  alt="Author"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-[var(--sage)]" />
              )}
            </div>

            <div>
              <div className="flex items-center flex-wrap gap-1.5">
                <span className="text-xs font-semibold text-[var(--ink)] font-sans-ui">
                  {author?.fullName || author?.name || "Anonymous Member"}
                </span>
                {author?.role && (
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-[var(--cream)] text-[var(--sage)] border border-[var(--border-dk)]">
                    {author.role}
                  </span>
                )}
                {author?.canContribute && (
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-2.5 h-2.5 text-emerald-600" /> ✓ Verified Contributor
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-[#5a6e5c]">
                <Clock className="w-3 h-3 text-[var(--sage)]" />
                <span>{formatDate(post.createdAt)}</span>
              </div>
            </div>
          </div>

          <Badge variant={getCategoryBadgeVariant(post.category)}>
            {post.category.replace(/_/g, " ")}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="font-serif-display text-lg text-[var(--ink)] group-hover:text-[var(--gold)] transition-colors leading-snug">
          {post.title}
        </h3>

        {/* Content Preview */}
        <p className="text-xs text-[#4a5c4c] line-clamp-2 leading-relaxed">
          {post.content}
        </p>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {post.tags.map((tag, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--sage)] bg-[var(--cream)] px-2 py-0.5 rounded border border-[var(--border-dk)]"
              >
                <Tag className="w-2.5 h-2.5" />
                <span>#{tag}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Stats & Actions */}
      <div className="pt-3 border-t border-[var(--border-dk)] flex items-center justify-between text-xs text-[#5a6e5c]">
        <div className="flex items-center gap-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleLikePost(post);
            }}
            className={`flex items-center gap-1 hover:text-rose-600 transition-colors cursor-pointer ${
              post.isLiked ? "text-rose-600 font-semibold" : ""
            }`}
            title="Like post"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                post.isLiked ? "fill-rose-600 text-rose-600" : ""
              }`}
            />
            <span>{post.likesCount}</span>
          </button>

          <div className="flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5 text-[var(--sage)]" />
            <span>{post.commentsCount}</span>
          </div>

          <div className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-[var(--sage)]" />
            <span>{post.viewsCount}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Author/Admin controls */}
          {isAuthor && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveTab("edit", post);
              }}
              className="p-1 text-[#5a6e5c] hover:text-[var(--ink)] transition-colors cursor-pointer"
              title="Edit Post"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}

          {(isAuthor || isAdmin) && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                openDeleteModal("POST", post._id);
              }}
              className="p-1 text-[#5a6e5c] hover:text-rose-600 transition-colors cursor-pointer"
              title="Delete Post"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              openReportModal("POST", post._id);
            }}
            className="p-1 text-[#5a6e5c] hover:text-amber-600 transition-colors cursor-pointer"
            title="Report Post"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
          </button>

          <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] group-hover:text-[var(--gold)] text-xs ml-2">
            Open <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
};
