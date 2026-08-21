import React, { useState } from "react";
import type { ForumComment } from "../../services/forumService";
import { useAuthStore } from "../../context/useAuthStore";
import { useForumStore } from "../../context/useForumStore";
import {
  MessageSquare,
  User,
  Edit2,
  Trash2,
  ShieldAlert,
  Send,
} from "lucide-react";
import { Button } from "../ui/Button";
import { SkeletonLoader, Pagination } from "../ui/CommonUI";

interface CommentSectionProps {
  postId: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ postId }) => {
  const { user } = useAuthStore();
  const {
    comments,
    commentsPagination,
    isCommentsLoading,
    addComment,
    updateComment,
    openReportModal,
    openDeleteModal,
    fetchComments,
    isSubmitting,
  } = useForumStore();

  const [newCommentText, setNewCommentText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || isSubmitting) return;
    await addComment(postId, newCommentText.trim());
    setNewCommentText("");
  };

  const handleStartEdit = (c: ForumComment) => {
    setEditingCommentId(c._id);
    setEditContent(c.content);
  };

  const handleSaveEdit = async (commentId: string) => {
    if (!editContent.trim()) return;
    await updateComment(commentId, editContent.trim());
    setEditingCommentId(null);
  };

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

  return (
    <div className="space-y-6 pt-6 border-t border-[var(--border-dk)]">
      <div className="flex items-center gap-2 font-serif-display text-lg text-[var(--ink)]">
        <MessageSquare className="w-5 h-5 text-[var(--gold)]" />
        <h3>Comments ({commentsPagination.totalItems || comments.length})</h3>
      </div>

      {/* New Comment Input Box */}
      <form onSubmit={handlePostComment} className="space-y-3 bg-white p-4 rounded-[var(--r-lg)] border border-[var(--border-dk)] shadow-xs">
        <textarea
          rows={3}
          value={newCommentText}
          onChange={(e) => setNewCommentText(e.target.value)}
          placeholder="Write a respectful, helpful comment..."
          className="w-full p-3 bg-[var(--cream)] border border-[var(--border-dk)] focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20 rounded-[var(--r)] text-xs text-[var(--ink)] font-sans-ui leading-relaxed resize-none placeholder:text-[#8a9e8c]"
        />

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            disabled={!newCommentText.trim() || isSubmitting}
            isLoading={isSubmitting}
            className="!py-2 !px-4 text-xs"
            icon={<Send className="w-3.5 h-3.5" />}
          >
            Post Comment
          </Button>
        </div>
      </form>

      {/* Comment List */}
      {isCommentsLoading ? (
        <SkeletonLoader variant="line" count={3} />
      ) : comments.length === 0 ? (
        <div className="p-6 text-center text-xs text-[#5a6e5c] bg-white rounded-[var(--r-lg)] border border-[var(--border-dk)]">
          <p className="font-medium text-[var(--ink)] mb-1">No comments yet</p>
          <p>Be the first to share your thoughts on this discussion.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => {
            const isAuthor = user?.id === comment.authorId?._id;
            const isAdmin = user?.role === "ADMIN";
            const isEditing = editingCommentId === comment._id;

            return (
              <div
                key={comment._id}
                className="p-4 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2.5 shadow-2xs"
              >
                {/* Comment Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[var(--cream)] text-[var(--ink)] border border-[var(--border-dk)] flex items-center justify-center font-bold text-xs shrink-0">
                      {comment.authorId?.profileImage ? (
                        <img
                          src={comment.authorId.profileImage}
                          alt="Author"
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-3.5 h-3.5 text-[var(--sage)]" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[var(--ink)]">
                          {comment.authorId?.fullName || comment.authorId?.name || "Member"}
                        </span>
                        {comment.authorId?.role && (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-[var(--cream)] text-[var(--sage)] border border-[var(--border-dk)]">
                            {comment.authorId.role}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#5a6e5c]">
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Actions (Edit / Delete / Report) */}
                  <div className="flex items-center gap-1.5 text-xs text-[#5a6e5c]">
                    {isAuthor && !isEditing && (
                      <button
                        onClick={() => handleStartEdit(comment)}
                        className="p-1 hover:text-[var(--ink)] cursor-pointer"
                        title="Edit comment"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {(isAuthor || isAdmin) && (
                      <button
                        onClick={() => openDeleteModal("COMMENT", comment._id)}
                        className="p-1 hover:text-rose-600 cursor-pointer"
                        title="Delete comment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => openReportModal("COMMENT", comment._id)}
                      className="p-1 hover:text-amber-600 cursor-pointer"
                      title="Report comment"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Comment Body / Inline Edit */}
                {isEditing ? (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={2}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full p-2 bg-[var(--cream)] border border-[var(--border-dk)] focus:border-[var(--gold)] rounded text-xs text-[var(--ink)]"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => setEditingCommentId(null)}
                        className="!py-1 !px-2 text-[11px]"
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        onClick={() => handleSaveEdit(comment._id)}
                        className="!py-1 !px-2 text-[11px]"
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#3a4d3d] leading-relaxed">
                    {comment.content}
                  </p>
                )}

                {/* Comment Footer */}
                <div className="pt-0.5" />
              </div>
            );
          })}

          {/* Comment Pagination */}
          <Pagination
            currentPage={commentsPagination.currentPage}
            totalPages={commentsPagination.totalPages}
            onPageChange={(page) => fetchComments(postId, page)}
          />
        </div>
      )}
    </div>
  );
};
