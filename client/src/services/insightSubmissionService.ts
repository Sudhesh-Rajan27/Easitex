import { api } from "./api";
import type { KnowledgeContentType, KnowledgeCategory } from "./knowledgeService";

export type SubmissionStatus = "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "REJECTED" | "ARCHIVED";

export interface SourceItem {
  sourceType: string;
  name: string;
  url: string;
  documentTitle?: string | null;
  publicationDate?: string | null;
  description?: string | null;
  verificationStatus?: "PENDING" | "VERIFIED" | "REJECTED";
}

export interface InsightSubmission {
  _id: string;
  title: string;
  summary: string;
  content: string;
  contentType: KnowledgeContentType;
  category: KnowledgeCategory;
  tags: string[];
  status: SubmissionStatus;
  author: {
    _id: string;
    fullName: string;
    email: string;
    role: string;
    canContribute: boolean;
  };
  sources: SourceItem[];
  adminNotes?: string;
  reviewedBy?: {
    _id: string;
    fullName: string;
    email: string;
  } | null;
  reviewedAt?: string | null;
  publishedAt?: string | null;
  articleId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubmissionPayload {
  title: string;
  summary: string;
  content: string;
  contentType: KnowledgeContentType;
  category: KnowledgeCategory;
  tags?: string[];
  sources: SourceItem[];
}

export interface UpdateSubmissionPayload {
  title?: string;
  summary?: string;
  content?: string;
  contentType?: KnowledgeContentType;
  category?: KnowledgeCategory;
  tags?: string[];
  sources?: SourceItem[];
}

export const insightSubmissionService = {
  /**
   * Create a new insight submission.
   */
  async createSubmission(payload: CreateSubmissionPayload): Promise<InsightSubmission> {
    const res = await api.post("/insights/submissions", payload);
    return res.data.data;
  },

  /**
   * Get contributor's own submissions.
   */
  async getMySubmissions(): Promise<InsightSubmission[]> {
    const res = await api.get("/insights/submissions/my");
    return res.data.data?.submissions || [];
  },

  /**
   * Get specific submission details (contributor or admin).
   */
  async getSubmissionById(id: string): Promise<InsightSubmission> {
    const res = await api.get(`/insights/submissions/${id}`);
    return res.data.data;
  },

  /**
   * Update draft/rejected submission.
   */
  async updateSubmission(id: string, payload: UpdateSubmissionPayload): Promise<InsightSubmission> {
    const res = await api.put(`/insights/submissions/${id}`, payload);
    return res.data.data;
  },

  /**
   * Admin: List moderation queue.
   */
  async getAdminSubmissions(params?: {
    status?: SubmissionStatus;
    contentType?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ submissions: InsightSubmission[]; pagination: any }> {
    const res = await api.get("/admin/insights/submissions", { params });
    return res.data.data;
  },

  /**
   * Admin: Approve submission (publishes article & syncs vector).
   */
  async approveSubmission(id: string, notes?: string): Promise<InsightSubmission> {
    const res = await api.put(`/admin/insights/submissions/${id}/approve`, { adminNotes: notes });
    return res.data.data;
  },

  /**
   * Admin: Reject submission.
   */
  async rejectSubmission(id: string, notes?: string): Promise<InsightSubmission> {
    const res = await api.put(`/admin/insights/submissions/${id}/reject`, { adminNotes: notes });
    return res.data.data;
  },

  /**
   * Admin: Archive submission.
   */
  async archiveSubmission(id: string, notes?: string): Promise<InsightSubmission> {
    const res = await api.put(`/admin/insights/submissions/${id}/archive`, { adminNotes: notes });
    return res.data.data;
  },

  /**
   * Admin: Delete submission.
   */
  async deleteSubmission(id: string): Promise<void> {
    await api.delete(`/admin/insights/submissions/${id}`);
  },

  /**
   * Admin: Verify individual source reference.
   */
  async verifySource(id: string, sourceIndex: number): Promise<InsightSubmission> {
    const res = await api.put(`/admin/insights/submissions/${id}/sources/${sourceIndex}/verify`);
    return res.data.data;
  },

  /**
   * Admin: Reject individual source reference.
   */
  async rejectSource(id: string, sourceIndex: number, reason?: string): Promise<InsightSubmission> {
    const res = await api.put(`/admin/insights/submissions/${id}/sources/${sourceIndex}/reject`, { reason });
    return res.data.data;
  },

  /**
   * Admin: Retrigger RAG Indexing for approved article.
   */
  async retriggerRAGIndex(id: string): Promise<InsightSubmission> {
    const res = await api.post(`/admin/insights/${id}/index`);
    return res.data.data;
  },
};
