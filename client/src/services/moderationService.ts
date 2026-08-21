import { api } from "./api";

export interface ModerationSummary {
  pendingContributors: number;
  pendingInsights: number;
  pendingCommunityPosts: number;
  pendingSources: number;
  indexingFailures: number;
}

export interface ModerationLogItem {
  _id: string;
  entityType: "CONTRIBUTOR_REQUEST" | "INSIGHT_SUBMISSION" | "COMMUNITY_POST" | "COMMUNITY_COMMENT";
  entityId: string;
  action:
    | "SUBMITTED"
    | "APPROVED"
    | "REJECTED"
    | "SUSPENDED"
    | "REVOKED"
    | "DELETED"
    | "RESTORED"
    | "SOURCE_VERIFIED"
    | "SOURCE_REJECTED"
    | "INDEXED"
    | "INDEX_FAILED";
  performedBy: {
    _id: string;
    fullName: string;
    email: string;
    role: string;
  };
  previousStatus?: string | null;
  newStatus?: string | null;
  reason?: string | null;
  metadata?: any;
  createdAt: string;
}

export const moderationService = {
  /**
   * Fetch admin moderation summary metrics.
   */
  async getSummary(): Promise<ModerationSummary> {
    const res = await api.get("/admin/moderation/summary");
    return res.data.data;
  },

  /**
   * Fetch paginated moderation audit logs.
   */
  async getLogs(params?: {
    page?: number;
    limit?: number;
    entityType?: string;
    action?: string;
    performedBy?: string;
  }): Promise<{ logs: ModerationLogItem[]; pagination: any }> {
    const res = await api.get("/admin/moderation/logs", { params });
    return res.data.data;
  },
};
