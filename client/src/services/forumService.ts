import { api } from "./api";

// ── Types & Interfaces ────────────────────────────────────────────────────────

export type ForumCategory =
  | "GENERAL"
  | "SUSTAINABILITY"
  | "COMPLIANCE"
  | "REGULATIONS"
  | "LCA"
  | "DIGITAL_PRODUCT_PASSPORT"
  | "CERTIFICATIONS"
  | "ESG";

export type PostStatus = "PENDING_REVIEW" | "PUBLISHED" | "REJECTED" | "HIDDEN" | "DELETED";
export type CommentStatus = "PUBLISHED" | "HIDDEN" | "DELETED";

export type SortOption = "Latest" | "Most Liked" | "Most Discussed" | "Most Viewed";

export interface ForumAuthor {
  _id: string;
  name?: string;
  fullName?: string;
  companyName?: string;
  role?: string;
  profileImage?: string;
  email?: string;
  canContribute?: boolean;
}

export interface ForumPost {
  _id: string;
  author: ForumAuthor;
  authorId?: ForumAuthor; // Legacy field alias
  title: string;
  content: string;
  category: ForumCategory;
  tags: string[];
  likesCount?: number;
  likeCount?: number;
  commentCount?: number;
  commentsCount?: number;
  viewsCount?: number;
  status: PostStatus;
  isPinned?: boolean;
  publishedAt?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  isLiked?: boolean;
  isLikedByMe?: boolean;
}

export interface ForumComment {
  _id: string;
  post: string;
  postId?: string;
  author: ForumAuthor;
  authorId?: ForumAuthor;
  content: string;
  likesCount?: number;
  status: CommentStatus;
  createdAt: string;
  updatedAt: string;
  isLiked?: boolean;
}

export type ReportReason =
  | "SPAM"
  | "MISINFORMATION"
  | "HARASSMENT"
  | "INAPPROPRIATE_CONTENT"
  | "OTHER";

export type ReportAction = "DISMISS" | "HIDE_CONTENT" | "DELETE_CONTENT";

export interface ForumReport {
  _id: string;
  reporterId: ForumAuthor;
  targetType: "POST" | "COMMENT";
  targetId: string;
  targetContent?: {
    _id: string;
    title?: string;
    content?: string;
    category?: string;
    author?: ForumAuthor;
  } | null;
  reason: ReportReason;
  description?: string;
  status: "PENDING" | "RESOLVED" | "DISMISSED";
  actionTaken?: ReportAction;
  resolvedBy?: ForumAuthor;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface CreatePostPayload {
  title: string;
  content: string;
  category: ForumCategory;
  tags?: string[];
}

export interface UpdatePostPayload {
  title?: string;
  content?: string;
  category?: ForumCategory;
  tags?: string[];
  status?: PostStatus;
}

export interface ReportPayload {
  targetType: "POST" | "COMMENT";
  targetId: string;
  reason: ReportReason;
  description?: string;
}

// ── Forum API Client ─────────────────────────────────────────────────────────

export const forumService = {
  // ── Posts ─────────────────────────────────────────────────────────────────
  async createPost(payload: CreatePostPayload): Promise<ForumPost> {
    const res = await api.post("/community/posts", payload);
    return res.data.data;
  },

  async getPosts(params?: {
    page?: number;
    limit?: number;
    category?: string;
    sort?: SortOption;
    search?: string;
  }): Promise<PaginatedResult<ForumPost>> {
    const res = await api.get("/community/posts", { params });
    return {
      data: res.data.data?.posts || (Array.isArray(res.data.data) ? res.data.data : []),
      pagination: res.data.data?.pagination || res.data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
  },

  async getPostById(id: string): Promise<ForumPost> {
    const res = await api.get(`/community/posts/${id}`);
    return res.data.data;
  },

  async updatePost(id: string, payload: UpdatePostPayload): Promise<ForumPost> {
    const res = await api.put(`/community/posts/${id}`, payload);
    return res.data.data;
  },

  async deletePost(id: string): Promise<boolean> {
    const res = await api.delete(`/community/posts/${id}`);
    return res.data.success;
  },

  async likePost(id: string): Promise<{ likeCount: number; isLiked: boolean }> {
    const res = await api.post(`/community/posts/${id}/like`);
    return res.data.data;
  },

  async unlikePost(id: string): Promise<{ likeCount: number; isLiked: boolean }> {
    const res = await api.post(`/community/posts/${id}/like`);
    return res.data.data;
  },

  // ── Comments ──────────────────────────────────────────────────────────────
  async addComment(postId: string, content: string): Promise<ForumComment> {
    const res = await api.post(`/community/posts/${postId}/comments`, { content });
    return res.data.data;
  },

  async getComments(
    postId: string,
    params?: { page?: number; limit?: number }
  ): Promise<PaginatedResult<ForumComment>> {
    const res = await api.get(`/community/posts/${postId}/comments`, { params });
    const list = Array.isArray(res.data.data) ? res.data.data : [];
    return {
      data: list,
      pagination: res.data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalItems: list.length,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
  },

  async updateComment(id: string, content: string): Promise<ForumComment> {
    const res = await api.put(`/community/comments/${id}`, { content });
    return res.data.data;
  },

  async deleteComment(id: string): Promise<boolean> {
    const res = await api.delete(`/community/comments/${id}`);
    return res.data.success;
  },

  // ── Admin Moderation ──────────────────────────────────────────────────────
  async getAdminPosts(params?: {
    status?: string;
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ posts: ForumPost[]; pagination: any }> {
    const res = await api.get("/admin/community/posts", { params });
    return res.data.data;
  },

  async approvePostAdmin(postId: string): Promise<ForumPost> {
    const res = await api.put(`/admin/community/posts/${postId}/approve`);
    return res.data.data;
  },

  async rejectPostAdmin(postId: string, reason?: string): Promise<ForumPost> {
    const res = await api.put(`/admin/community/posts/${postId}/reject`, { reason });
    return res.data.data;
  },

  async togglePinPostAdmin(postId: string): Promise<ForumPost> {
    const res = await api.put(`/admin/community/posts/${postId}/pin`);
    return res.data.data;
  },

  async hidePostAdmin(postId: string): Promise<ForumPost> {
    const res = await api.put(`/admin/community/posts/${postId}/hide`);
    return res.data.data;
  },

  async deletePostAdmin(postId: string): Promise<boolean> {
    const res = await api.delete(`/admin/community/posts/${postId}`);
    return res.data.success;
  },

  async hideCommentAdmin(commentId: string): Promise<ForumComment> {
    const res = await api.put(`/admin/community/comments/${commentId}/hide`);
    return res.data.data;
  },

  async deleteCommentAdmin(commentId: string): Promise<boolean> {
    const res = await api.delete(`/admin/community/comments/${commentId}`);
    return res.data.success;
  },

  // ── Report API Operations ───────────────────────────────────────────────
  async submitReport(payload: ReportPayload): Promise<ForumReport> {
    const res = await api.post("/forum/reports", payload);
    return res.data.data;
  },

  async getAdminReports(params?: { page?: number; status?: string }): Promise<{ reports: ForumReport[]; pagination: PaginationMeta }> {
    const res = await api.get("/forum/admin/reports", { params });
    const reportsList = Array.isArray(res.data.data)
      ? res.data.data
      : (res.data.data?.reports || []);
    const pagination = res.data.pagination || res.data.data?.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalItems: reportsList.length,
      hasNextPage: false,
      hasPreviousPage: false,
    };
    return { reports: reportsList, pagination };
  },

  async resolveAdminReport(reportId: string, action: ReportAction): Promise<ForumReport> {
    const res = await api.put(`/forum/admin/reports/${reportId}`, { action });
    return res.data.data;
  },
};
