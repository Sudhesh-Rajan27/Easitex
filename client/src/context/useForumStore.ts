import { create } from "zustand";
import { forumService } from "../services/forumService";
import type {
  ForumPost,
  ForumComment,
  ForumReport,
  SortOption,
  PaginationMeta,
  CreatePostPayload,
  UpdatePostPayload,
  ReportPayload,
  ReportAction,
} from "../services/forumService";


interface ForumState {
  posts: ForumPost[];
  pagination: PaginationMeta;
  selectedPost: ForumPost | null;
  selectedPostLiked: boolean;
  comments: ForumComment[];
  commentsPagination: PaginationMeta;

  categoryFilter: string; // "ALL" or ForumCategory
  sortOption: SortOption;
  searchQuery: string;

  activeTab: "feed" | "detail" | "create" | "edit" | "admin";
  editingPost: ForumPost | null;

  isLoading: boolean;
  isDetailLoading: boolean;
  isCommentsLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  successMessage: string | null;

  // Modals
  reportModal: { isOpen: boolean; targetType: "POST" | "COMMENT"; targetId: string } | null;
  deleteModal: { isOpen: boolean; targetType: "POST" | "COMMENT"; targetId: string } | null;

  // Admin
  adminReports: ForumReport[];
  adminReportsPagination: PaginationMeta;

  // Actions
  fetchPosts: (page?: number) => Promise<void>;
  fetchPostDetails: (id: string) => Promise<void>;
  createPost: (payload: CreatePostPayload) => Promise<ForumPost>;
  updatePost: (id: string, payload: UpdatePostPayload) => Promise<void>;
  deletePost: (id: string) => Promise<void>;
  toggleLikePost: (post: ForumPost) => Promise<void>;

  fetchComments: (postId: string, page?: number) => Promise<void>;
  addComment: (postId: string, content: string) => Promise<void>;
  updateComment: (commentId: string, content: string) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
  toggleLikeComment: (comment: ForumComment) => Promise<void>;

  searchPosts: (query: string) => Promise<void>;
  setCategoryFilter: (category: string) => void;
  setSortOption: (sort: SortOption) => void;
  setSearchQuery: (query: string) => void;

  submitReport: (payload: ReportPayload) => Promise<void>;
  fetchAdminReports: (page?: number, status?: string) => Promise<void>;
  resolveAdminReport: (reportId: string, action: ReportAction) => Promise<void>;
  hideAdminPost: (postId: string) => Promise<void>;
  hideAdminComment: (commentId: string) => Promise<void>;

  openReportModal: (targetType: "POST" | "COMMENT", targetId: string) => void;
  closeReportModal: () => void;
  openDeleteModal: (targetType: "POST" | "COMMENT", targetId: string) => void;
  closeDeleteModal: () => void;

  setActiveTab: (tab: "feed" | "detail" | "create" | "edit" | "admin", post?: ForumPost) => void;
  clearError: () => void;
  clearSuccessMessage: () => void;
}

const defaultPagination: PaginationMeta = {
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export const useForumStore = create<ForumState>((set, get) => ({
  posts: [],
  pagination: defaultPagination,
  selectedPost: null,
  selectedPostLiked: false,
  comments: [],
  commentsPagination: defaultPagination,

  categoryFilter: "ALL",
  sortOption: "Latest",
  searchQuery: "",

  activeTab: "feed",
  editingPost: null,

  isLoading: false,
  isDetailLoading: false,
  isCommentsLoading: false,
  isSubmitting: false,
  error: null,
  successMessage: null,

  reportModal: null,
  deleteModal: null,

  adminReports: [],
  adminReportsPagination: defaultPagination,

  fetchPosts: async (page = 1) => {
    const { categoryFilter, sortOption, searchQuery } = get();
    set({ isLoading: true, error: null });
    try {
      const res = await forumService.getPosts({
        page,
        limit: 10,
        category: categoryFilter === "ALL" ? undefined : categoryFilter,
        sort: sortOption,
        search: searchQuery.trim() || undefined,
      });
      const formattedPosts = res.data.map((p: any) => ({
        ...p,
        likesCount: p.likesCount ?? p.likeCount ?? (Array.isArray(p.likes) ? p.likes.length : 0),
        likeCount: p.likeCount ?? p.likesCount ?? (Array.isArray(p.likes) ? p.likes.length : 0),
        isLiked: p.isLiked ?? p.isLikedByMe ?? false,
        isLikedByMe: p.isLikedByMe ?? p.isLiked ?? false,
        commentsCount: p.commentsCount ?? p.commentCount ?? 0,
        commentCount: p.commentCount ?? p.commentsCount ?? 0,
      }));
      set({ posts: formattedPosts, pagination: res.pagination, isLoading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to load discussions.",
        isLoading: false,
      });
    }
  },

  fetchPostDetails: async (id: string) => {
    set({ isDetailLoading: true, error: null });
    try {
      const post = await forumService.getPostById(id);
      set({
        selectedPost: post,
        selectedPostLiked: Boolean(post.isLikedByMe || post.isLiked),
        isDetailLoading: false,
        activeTab: "detail",
      });
      // Fetch initial comments
      get().fetchComments(id, 1);
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to load post details.",
        isDetailLoading: false,
      });
    }
  },

  createPost: async (payload: CreatePostPayload) => {
    set({ isSubmitting: true, error: null });
    try {
      const post = await forumService.createPost(payload);
      set({
        isSubmitting: false,
        successMessage: "Your post has been submitted for review! It will appear publicly once approved by moderation.",
        selectedPost: post,
        selectedPostLiked: false,
        activeTab: "feed",
      });
      // Refresh post list
      get().fetchPosts(1);
      return post;
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to create discussion.";
      set({ error: msg, isSubmitting: false });
      throw new Error(msg);
    }
  },

  updatePost: async (id: string, payload: UpdatePostPayload) => {
    set({ isSubmitting: true, error: null });
    try {
      const updated = await forumService.updatePost(id, payload);
      set({
        selectedPost: updated,
        editingPost: null,
        isSubmitting: false,
        successMessage: "Discussion updated successfully!",
        activeTab: "detail",
      });
      get().fetchPosts(get().pagination.currentPage);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to update discussion.";
      set({ error: msg, isSubmitting: false });
      throw new Error(msg);
    }
  },

  deletePost: async (id: string) => {
    set({ isSubmitting: true, error: null });
    try {
      await forumService.deletePost(id);
      set({
        isSubmitting: false,
        successMessage: "Discussion deleted.",
        deleteModal: null,
        selectedPost: null,
        activeTab: "feed",
      });
      get().fetchPosts(get().pagination.currentPage);
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to delete discussion.",
        isSubmitting: false,
      });
    }
  },

  toggleLikePost: async (post: ForumPost) => {
    const isCurrentlyLiked =
      get().selectedPost?._id === post._id
        ? get().selectedPostLiked
        : post.isLiked;

    // Optimistic UI update
    const newLiked = !isCurrentlyLiked;
    const currentCount = post.likesCount ?? post.likeCount ?? 0;
    const newCount = Math.max(0, currentCount + (newLiked ? 1 : -1));

    set((state) => ({
      posts: state.posts.map((p) =>
        p._id === post._id
          ? { ...p, likesCount: newCount, likeCount: newCount, isLiked: newLiked }
          : p
      ),
      selectedPost:
        state.selectedPost?._id === post._id
          ? { ...state.selectedPost, likesCount: newCount, likeCount: newCount }
          : state.selectedPost,
      selectedPostLiked:
        state.selectedPost?._id === post._id ? newLiked : state.selectedPostLiked,
    }));

    try {
      const res = await forumService.likePost(post._id);
      set((state) => ({
        posts: state.posts.map((p) =>
          p._id === post._id
            ? { ...p, likesCount: res.likeCount, likeCount: res.likeCount, isLiked: res.isLiked }
            : p
        ),
        selectedPost:
          state.selectedPost?._id === post._id
            ? { ...state.selectedPost, likesCount: res.likeCount, likeCount: res.likeCount }
            : state.selectedPost,
        selectedPostLiked:
          state.selectedPost?._id === post._id ? res.isLiked : state.selectedPostLiked,
      }));
    } catch {
      // Rollback on failure
      set((state) => ({
        posts: state.posts.map((p) =>
          p._id === post._id
            ? { ...p, likesCount: currentCount, likeCount: currentCount, isLiked: isCurrentlyLiked }
            : p
        ),
      }));
    }
  },

  fetchComments: async (postId: string, page = 1) => {
    set({ isCommentsLoading: true });
    try {
      const res = await forumService.getComments(postId, { page, limit: 50 });
      set({
        comments: res.data,
        commentsPagination: res.pagination,
        isCommentsLoading: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to load comments.",
        isCommentsLoading: false,
      });
    }
  },

  addComment: async (postId: string, content: string) => {
    set({ isSubmitting: true, error: null });
    try {
      const comment = await forumService.addComment(postId, content);
      set((state) => {
        const curCount = state.selectedPost?.commentsCount ?? state.selectedPost?.commentCount ?? 0;
        return {
          comments: [...state.comments, comment],
          selectedPost: state.selectedPost
            ? {
                ...state.selectedPost,
                commentsCount: curCount + 1,
                commentCount: curCount + 1,
              }
            : null,
          isSubmitting: false,
        };
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to add comment.",
        isSubmitting: false,
      });
    }
  },

  updateComment: async (commentId: string, content: string) => {
    set({ isSubmitting: true, error: null });
    try {
      const updated = await forumService.updateComment(commentId, content);
      set((state) => ({
        comments: state.comments.map((c) =>
          c._id === commentId ? updated : c
        ),
        isSubmitting: false,
      }));
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to edit comment.",
        isSubmitting: false,
      });
    }
  },

  deleteComment: async (commentId: string) => {
    set({ isSubmitting: true, error: null });
    try {
      await forumService.deleteComment(commentId);
      set((state) => {
        const curCount = state.selectedPost?.commentsCount ?? state.selectedPost?.commentCount ?? 0;
        return {
          comments: state.comments.filter((c) => c._id !== commentId),
          selectedPost: state.selectedPost
            ? {
                ...state.selectedPost,
                commentsCount: Math.max(0, curCount - 1),
                commentCount: Math.max(0, curCount - 1),
              }
            : null,
          deleteModal: null,
          isSubmitting: false,
        };
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to delete comment.",
        isSubmitting: false,
      });
    }
  },

  toggleLikeComment: async (_comment: ForumComment) => {
    // Comment liking not supported by the backend models/schemas.
    console.log("Comment liking is not supported by backend.");
  },

  searchPosts: async (query: string) => {
    set({ searchQuery: query, categoryFilter: "ALL" });
    get().fetchPosts(1);
  },

  setCategoryFilter: (category: string) => {
    set({ categoryFilter: category, searchQuery: "" });
    get().fetchPosts(1);
  },

  setSortOption: (sort: SortOption) => {
    set({ sortOption: sort });
    get().fetchPosts(1);
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  submitReport: async (payload: ReportPayload) => {
    set({ isSubmitting: true, error: null });
    try {
      await forumService.submitReport(payload);
      set({
        successMessage: "Thank you. Your report has been submitted to moderation.",
        reportModal: null,
        isSubmitting: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to submit content report.",
        isSubmitting: false,
      });
    }
  },

  fetchAdminReports: async (page = 1, status = "PENDING") => {
    set({ isLoading: true, error: null });
    try {
      const res = await forumService.getAdminReports({ page, status });
      set({
        adminReports: res.reports || [],
        adminReportsPagination: res.pagination || defaultPagination,
        isLoading: false,
      });
    } catch (err: any) {
      console.error("Error fetching admin reports:", err);
      set({
        error: err.response?.data?.message || "Failed to load moderation reports.",
        isLoading: false,
      });
    }
  },

  resolveAdminReport: async (reportId: string, action: ReportAction) => {
    set({ isSubmitting: true, error: null });
    try {
      await forumService.resolveAdminReport(reportId, action);
      set({
        successMessage: `Report resolved (${action.replace(/_/g, " ")}) successfully.`,
        isSubmitting: false,
      });
      // Refresh reports list
      get().fetchAdminReports(get().adminReportsPagination.currentPage);
      // Refresh feed posts in case content was hidden/deleted
      get().fetchPosts(1);
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to resolve report.",
        isSubmitting: false,
      });
    }
  },

  hideAdminPost: async (postId: string) => {
    try {
      await forumService.hidePostAdmin(postId);
      set((state) => ({
        posts: state.posts.map((p) =>
          p._id === postId ? { ...p, status: "HIDDEN" } : p
        ),
        selectedPost: state.selectedPost?._id === postId ? { ...state.selectedPost, status: "HIDDEN" } : state.selectedPost,
        successMessage: "Post status updated.",
      }));
    } catch (err: any) {
      set({ error: "Failed to moderate post." });
    }
  },

  hideAdminComment: async (commentId: string) => {
    try {
      await forumService.hideCommentAdmin(commentId);
      set((state) => ({
        comments: state.comments.map((c) =>
          c._id === commentId ? { ...c, status: "HIDDEN" } : c
        ),
        successMessage: "Comment hidden successfully.",
      }));
    } catch (err: any) {
      set({ error: "Failed to hide comment." });
    }
  },

  openReportModal: (targetType, targetId) => {
    set({ reportModal: { isOpen: true, targetType, targetId } });
  },

  closeReportModal: () => {
    set({ reportModal: null });
  },

  openDeleteModal: (targetType, targetId) => {
    set({ deleteModal: { isOpen: true, targetType, targetId } });
  },

  closeDeleteModal: () => {
    set({ deleteModal: null });
  },

  setActiveTab: (tab, post) => {
    set({
      activeTab: tab,
      editingPost: tab === "edit" ? post || null : null,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
  clearSuccessMessage: () => set({ successMessage: null }),
}));
