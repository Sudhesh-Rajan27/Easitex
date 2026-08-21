import { api } from "./api";

export type ContributorRequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" | "REVOKED";

export interface ContributorRequest {
  _id: string;
  user: {
    _id: string;
    fullName: string;
    email: string;
    role: string;
    canContribute: boolean;
  };
  professionalBackground: string;
  organization: string;
  areasOfExpertise: string[];
  reasonForContribution: string;
  credentials: string[];
  sourceOfCredibility: string;
  status: ContributorRequestStatus;
  adminNotes?: string;
  reviewedBy?: {
    _id: string;
    fullName: string;
    email: string;
  };
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequestPayload {
  professionalBackground: string;
  organization: string;
  areasOfExpertise: string[];
  reasonForContribution: string;
  credentials?: string[];
  sourceOfCredibility: string;
}

export interface ContributorStatusResponse {
  status: ContributorRequestStatus | "NONE";
  canPublish: boolean;
}

export const contributorService = {
  /**
   * Submit contributor access request.
   */
  async submitRequest(payload: CreateRequestPayload): Promise<ContributorRequest> {
    const res = await api.post("/contributors/request", payload);
    return res.data.data;
  },

  /**
   * Get current user's normalized contributor credibility status.
   */
  async getStatus(): Promise<ContributorStatusResponse> {
    const res = await api.get("/contributors/status");
    return res.data.data;
  },

  /**
   * Get current user's latest request.
   */
  async getMyRequest(): Promise<ContributorRequest | null> {
    const res = await api.get("/contributors/my-request");
    return res.data.data;
  },

  /**
   * Admin: List requests.
   */
  async getAdminRequests(params?: {
    status?: ContributorRequestStatus;
    page?: number;
    limit?: number;
  }): Promise<{ requests: ContributorRequest[]; pagination: any }> {
    const res = await api.get("/admin/contributors/requests", { params });
    return res.data.data;
  },

  /**
   * Admin: Get request detail.
   */
  async getRequestById(id: string): Promise<ContributorRequest> {
    const res = await api.get(`/admin/contributors/requests/${id}`);
    return res.data.data;
  },

  /**
   * Admin: Approve request.
   */
  async approveRequest(id: string, notes?: string): Promise<ContributorRequest> {
    const res = await api.put(`/admin/contributors/requests/${id}/approve`, { adminNotes: notes });
    return res.data.data;
  },

  /**
   * Admin: Reject request.
   */
  async rejectRequest(id: string, notes?: string): Promise<ContributorRequest> {
    const res = await api.put(`/admin/contributors/requests/${id}/reject`, { adminNotes: notes });
    return res.data.data;
  },

  /**
   * Admin: Suspend request.
   */
  async suspendRequest(id: string, notes?: string): Promise<ContributorRequest> {
    const res = await api.put(`/admin/contributors/requests/${id}/suspend`, { adminNotes: notes });
    return res.data.data;
  },

  /**
   * Admin: Revoke contributor.
   */
  async revokeStatus(userId: string, notes?: string): Promise<void> {
    await api.put(`/admin/contributors/${userId}/revoke`, { adminNotes: notes });
  },
};
