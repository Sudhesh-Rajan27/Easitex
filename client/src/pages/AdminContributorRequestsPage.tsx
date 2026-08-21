import React, { useEffect, useState } from "react";
import { contributorService } from "../services/contributorService";
import type { ContributorRequest } from "../services/contributorService";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { SectionHeader, Spinner } from "../components/ui/CommonUI";
import { AlertCircle, CheckCircle2, ExternalLink, Shield, X } from "lucide-react";

export const AdminContributorRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<ContributorRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"PENDING" | "APPROVED" | "REJECTED" | "REVOKED">("PENDING");

  // Selected request review details
  const [selectedReq, setSelectedReq] = useState<ContributorRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; type: "APPROVE" | "REJECT" | "REVOKE"; targetId: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await contributorService.getAdminRequests({ status: activeTab });
      setRequests(data.requests || []);
    } catch (err) {
      console.error("Error fetching requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  const handleAction = async () => {
    if (!confirmModal) return;
    const { type, targetId } = confirmModal;
    setActionLoading(true);

    try {
      if (type === "APPROVE") {
        await contributorService.approveRequest(targetId, adminNotes);
        setMessage("Request approved. Contributor status is now active.");
      } else if (type === "REJECT") {
        await contributorService.rejectRequest(targetId, adminNotes);
        setMessage("Request declined.");
      } else if (type === "REVOKE") {
        // For revocation, targetId is the userId
        const requestDoc = requests.find((r) => r._id === targetId || r.user?._id === targetId);
        const userId = requestDoc?.user?._id || targetId;
        await contributorService.revokeStatus(userId, adminNotes);
        setMessage("Contributor privileges revoked.");
      }
      setConfirmModal(null);
      setSelectedReq(null);
      setAdminNotes("");
      fetchRequests();
    } catch (err: any) {
      console.error(err);
      setMessage(`Error: ${err.response?.data?.message || "Failed to execute request action."}`);
    } finally {
      setActionLoading(false);
    }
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
    <div className="max-w-6xl mx-auto space-y-6 py-6 animate-in fade-in duration-200 p-1 sm:p-4">
      <SectionHeader
        kicker="Platform Administration"
        title="Contributor Access Requests"
        description="Verify professional ESG backgrounds and approve/revoke user contribution privileges."
      />

      {/* Message Banner */}
      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-[var(--r-lg)] flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-emerald-700 hover:text-emerald-950">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-dk)] pb-px overflow-x-auto">
        {(["PENDING", "APPROVED", "REJECTED", "REVOKED"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setSelectedReq(null);
            }}
            className={`py-2.5 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab
                ? "border-[var(--gold)] text-[var(--ink)]"
                : "border-transparent text-[#5a6e5c] hover:text-[var(--ink)]"
            }`}
          >
            {tab} Requests
          </button>
        ))}
      </div>

      {/* Two column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Request List */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-0 overflow-hidden">
            <div className="p-4 border-b border-[var(--border-dk)] bg-[var(--cream)]/30">
              <h3 className="font-serif-display text-base text-[var(--ink)]">
                Applications ({requests.length})
              </h3>
            </div>

            {loading ? (
              <div className="p-12 text-center">
                <Spinner size={24} />
              </div>
            ) : requests.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#5a6e5c]">
                No contributor applications in {activeTab} status.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-dk)] bg-white">
                {requests.map((req) => (
                  <div
                    key={req._id}
                    onClick={() => {
                      setSelectedReq(req);
                      setAdminNotes(req.adminNotes || "");
                    }}
                    className={`p-4 cursor-pointer transition-colors text-xs space-y-2 ${
                      selectedReq?._id === req._id ? "bg-[var(--cream)]/40 border-l-2 border-[var(--gold)]" : "hover:bg-[var(--cream)]/10"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--ink)]">
                        {req.user?.fullName || "Applicant"}
                      </span>
                      <span className="text-[10px] text-[#8a9e8c]">
                        {formatDate(req.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#5a6e5c]">
                      <span>Org: {req.organization || "Independent"}</span>
                      <span className="bg-[var(--cream)] px-2 py-0.5 rounded font-medium border border-[var(--border-dk)]">
                        {req.areasOfExpertise?.[0]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Details & Actions */}
        <div>
          {selectedReq ? (
            <Card className="p-6 space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-[var(--border-dk)] pb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)]">
                  Application Review
                </span>
                <h3 className="font-serif-display text-xl text-[var(--ink)] mt-0.5">
                  {selectedReq.user?.fullName}
                </h3>
                <p className="text-[11px] text-[#5a6e5c]">{selectedReq.user?.email}</p>
              </div>

              <div className="space-y-4 text-xs">
                {/* Background */}
                <div className="space-y-1">
                  <span className="font-bold text-[#5a6e5c] uppercase text-[9px] tracking-wider block">
                    Professional Background
                  </span>
                  <p className="p-3 bg-[var(--cream)]/50 rounded border border-[var(--border-dk)] text-[#2b3a2d] leading-relaxed break-words break-all whitespace-pre-wrap">
                    {selectedReq.professionalBackground}
                  </p>
                </div>

                {/* Reason */}
                <div className="space-y-1">
                  <span className="font-bold text-[#5a6e5c] uppercase text-[9px] tracking-wider block">
                    Reason for wanting to contribute
                  </span>
                  <p className="p-3 bg-[var(--cream)]/50 rounded border border-[var(--border-dk)] text-[#2b3a2d] leading-relaxed break-words break-all whitespace-pre-wrap">
                    {selectedReq.reasonForContribution}
                  </p>
                </div>

                {/* Credibility */}
                <div className="space-y-1">
                  <span className="font-bold text-[#5a6e5c] uppercase text-[9px] tracking-wider block">
                    Credibility Source
                  </span>
                  <p className="font-semibold text-[var(--ink)] break-words break-all">{selectedReq.sourceOfCredibility}</p>
                </div>

                {/* Expertise */}
                <div className="space-y-1">
                  <span className="font-bold text-[#5a6e5c] uppercase text-[9px] tracking-wider block">
                    Expertise Areas
                  </span>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {selectedReq.areasOfExpertise?.map((e, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-white border border-[var(--border-dk)] text-[10px] font-medium text-[var(--sage)] rounded"
                      >
                        {e}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Credentials */}
                {selectedReq.credentials && selectedReq.credentials.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="font-bold text-[#5a6e5c] uppercase text-[9px] tracking-wider block">
                      Credentials Link List
                    </span>
                    <div className="space-y-1">
                      {selectedReq.credentials.map((c, idx) => (
                        <a
                          key={idx}
                          href={c}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-[var(--gold)] hover:underline break-all block"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{c}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Admin decision input */}
              <div className="space-y-3 pt-4 border-t border-[var(--border-dk)]">
                <label className="text-xs font-semibold text-[var(--ink)] block">
                  Moderator Assessment Notes
                </label>
                <textarea
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Record auditor details or rejection reasons for contributor record..."
                  className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                />

                {/* Action buttons */}
                <div className="pt-2 flex flex-col gap-2">
                  {activeTab === "PENDING" && (
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setConfirmModal({ isOpen: true, type: "REJECT", targetId: selectedReq._id })}
                        className="text-xs text-rose-700 border-rose-300 hover:bg-rose-50 w-full"
                      >
                        Decline
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => setConfirmModal({ isOpen: true, type: "APPROVE", targetId: selectedReq._id })}
                        className="text-xs w-full"
                      >
                        Approve Access
                      </Button>
                    </div>
                  )}

                  {activeTab === "APPROVED" && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setConfirmModal({ isOpen: true, type: "REVOKE", targetId: selectedReq._id })}
                      className="text-xs text-rose-700 border-rose-300 hover:bg-rose-50 w-full"
                    >
                      Revoke Privileges
                    </Button>
                  )}

                  {(activeTab === "REJECTED" || activeTab === "REVOKED") && (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => setConfirmModal({ isOpen: true, type: "APPROVE", targetId: selectedReq._id })}
                      className="text-xs w-full"
                    >
                      Restore Contributor Access
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-8 text-center text-xs text-[#5a6e5c] border-dashed">
              <Shield className="w-10 h-10 text-[#8a9e8c] mx-auto mb-2" />
              <p>Select an application to view credibility documents and make a review decision.</p>
            </Card>
          )}
        </div>
      </div>

      {/* Confirmation Dialog Modal */}
      {confirmModal?.isOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <Card className="max-w-sm w-full p-6 space-y-4 shadow-xl border border-[var(--border-dk)] animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif-display text-lg text-[var(--ink)]">Confirm Action</h3>
                <p className="text-xs text-[#5a6e5c] leading-relaxed">
                  {confirmModal.type === "APPROVE" && "Are you sure you want to approve contributor access for this user?"}
                  {confirmModal.type === "REJECT" && "Are you sure you want to decline this contributor request?"}
                  {confirmModal.type === "REVOKE" && "Are you sure you want to revoke contributor status? This will prevent them from making new submissions."}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => setConfirmModal(null)}
                disabled={actionLoading}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleAction}
                isLoading={actionLoading}
                disabled={actionLoading}
                className="text-xs !bg-rose-700 !hover:bg-rose-800"
              >
                Confirm
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
