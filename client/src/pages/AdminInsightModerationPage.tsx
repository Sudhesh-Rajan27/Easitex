import React, { useEffect, useState } from "react";
import { insightSubmissionService } from "../services/insightSubmissionService";
import type { InsightSubmission } from "../services/insightSubmissionService";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { SectionHeader, Spinner } from "../components/ui/CommonUI";
import { AlertCircle, CheckCircle2, ExternalLink, X } from "lucide-react";

export const AdminInsightModerationPage: React.FC = () => {
  const [submissions, setSubmissions] = useState<InsightSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"PENDING_REVIEW" | "APPROVED" | "REJECTED">("PENDING_REVIEW");

  // Filter params
  const [contentType, setContentType] = useState("");
  const [search, setSearch] = useState("");

  // Review states
  const [selectedSub, setSelectedSub] = useState<InsightSubmission | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; type: "APPROVE" | "REJECT" | "ARCHIVE" | "DELETE"; targetId: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const data = await insightSubmissionService.getAdminSubmissions({
        status: activeTab,
        contentType: contentType || undefined,
        search: search.trim() || undefined,
      });
      setSubmissions(data.submissions || []);
    } catch (err) {
      console.error("Error loading submissions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [activeTab, contentType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSubmissions();
  };

  const handleAction = async () => {
    if (!confirmModal) return;
    const { type, targetId } = confirmModal;
    setActionLoading(true);

    try {
      if (type === "APPROVE") {
        await insightSubmissionService.approveSubmission(targetId, adminNotes);
        setMessage("Insight approved and published! Knowledge indexing successfully initiated.");
      } else if (type === "REJECT") {
        await insightSubmissionService.rejectSubmission(targetId, adminNotes);
        setMessage("Insight declined.");
      } else if (type === "ARCHIVE") {
        await insightSubmissionService.archiveSubmission(targetId, adminNotes);
        setMessage("Insight archived.");
      } else if (type === "DELETE") {
        await insightSubmissionService.deleteSubmission(targetId);
        setMessage("Insight submission deleted.");
      }
      setConfirmModal(null);
      setSelectedSub(null);
      setAdminNotes("");
      fetchSubmissions();
    } catch (err: any) {
      console.error(err);
      setMessage(`Error: ${err.response?.data?.message || "Failed to execute moderation action."}`);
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
        kicker="Insight Moderation"
        title="Educational Insights Moderator Queue"
        description="Verify and moderate educational articles, step-by-step guides, checklists, and case studies before publication."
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

      {/* Filter and Search Panel */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-[var(--r-lg)] border border-[var(--border-dk)] shadow-2xs">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pending submissions by title..."
            className="flex-1 p-2 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
          />
          <Button type="submit" variant="primary" className="!py-2 !px-4 text-xs">
            Search
          </Button>
        </form>

        <div className="shrink-0 flex items-center gap-2">
          <select
            value={contentType}
            onChange={(e) => setContentType(e.target.value)}
            className="p-2 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
          >
            <option value="">All Content Types</option>
            <option value="EDUCATIONAL_ARTICLE">Educational Article</option>
            <option value="GUIDE">Step-by-Step Guide</option>
            <option value="FAQ">FAQ</option>
            <option value="CASE_STUDY">Case Study</option>
            <option value="CHECKLIST">Checklist</option>
            <option value="GLOSSARY">Glossary</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-dk)] pb-px overflow-x-auto">
        {(["PENDING_REVIEW", "APPROVED", "REJECTED"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setSelectedSub(null);
            }}
            className={`py-2.5 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab
                ? "border-[var(--gold)] text-[var(--ink)]"
                : "border-transparent text-[#5a6e5c] hover:text-[var(--ink)]"
            }`}
          >
            {tab.replace(/_/g, " ")} Queue
          </button>
        ))}
      </div>

      {/* Detail View Panel - Opens FULL WIDTH ABOVE the Submissions List when an Insight is clicked */}
      {selectedSub && (
        <Card className="p-6 space-y-6 animate-in fade-in duration-200 border-2 border-[var(--gold)]/40 shadow-md relative bg-white">
          <button
            type="button"
            onClick={() => setSelectedSub(null)}
            className="absolute top-4 right-4 p-1.5 text-[#5a6e5c] hover:text-[var(--ink)] hover:bg-[var(--cream)] rounded-full transition-colors cursor-pointer"
            title="Close Detail View"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="border-b border-[var(--border-dk)] pb-3 pr-8">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)]">
              Insight Detail View & Moderation Panel
            </span>
            <h3 className="font-serif-display text-xl text-[var(--ink)] mt-0.5 leading-snug">
              {selectedSub.title}
            </h3>
            <p className="text-xs text-[#5a6e5c]">
              Written by: <span className="font-semibold text-[var(--ink)]">{selectedSub.author?.fullName || "Contributor"}</span> | Submitted: {formatDate(selectedSub.createdAt)}
            </p>
          </div>

          <div className="space-y-4 text-xs">
            {/* Summary */}
            <div className="space-y-1">
              <span className="font-bold text-[#5a6e5c] uppercase text-[9px] tracking-wider block">
                Summary / Abstract
              </span>
              <p className="text-[#2b3a2d] leading-relaxed italic bg-[var(--cream)]/30 p-3 rounded border border-[var(--border-dk)] text-xs">
                {selectedSub.summary}
              </p>
            </div>

            {/* Content body */}
            <div className="space-y-1">
              <span className="font-bold text-[#5a6e5c] uppercase text-[9px] tracking-wider block">
                Content Body
              </span>
              <p className="text-[#2b3a2d] leading-relaxed whitespace-pre-line bg-[var(--cream)]/30 p-4 rounded border border-[var(--border-dk)] font-sans-ui text-xs max-h-96 overflow-y-auto">
                {selectedSub.content}
              </p>
            </div>

            {/* RAG Vector Status if approved */}
            {selectedSub.status === "APPROVED" && (
              <div className="p-3 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--ink)]">AI Vector Knowledge Status</span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800">
                    ✓ RAG INDEXED (ChromaDB)
                  </span>
                </div>
                <p className="text-[11px] text-[#5a6e5c]">
                  Vectorized with metadata <code className="bg-white px-1 py-0.5 rounded border text-[10px]">contentOrigin: "verified_contributor"</code> for AI RAG.
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await insightSubmissionService.retriggerRAGIndex(selectedSub._id);
                      setMessage("RAG indexing successfully re-triggered!");
                    } catch (err: any) {
                      setMessage("Error re-triggering RAG indexing: " + (err.response?.data?.message || err.message));
                    }
                  }}
                  className="text-[11px] font-semibold text-[var(--gold)] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>🔄 Retry / Refresh AI Vector Indexing</span>
                </button>
              </div>
            )}

            {/* Sources list with Admin Verification Actions */}
            <div className="space-y-2">
              <span className="font-bold text-[#5a6e5c] uppercase text-[9px] tracking-wider block">
                Submitted Sources & Admin Verification Status
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedSub.sources?.map((src, idx) => (
                  <div key={idx} className="p-3 bg-white border border-[var(--border-dk)] rounded text-[11px] space-y-2">
                    <div className="flex items-center justify-between font-bold text-[var(--ink)]">
                      <span>{src.name}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                        src.verificationStatus === "VERIFIED"
                          ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                          : src.verificationStatus === "REJECTED"
                          ? "bg-rose-50 border-rose-300 text-rose-800"
                          : "bg-amber-50 border-amber-300 text-amber-800"
                      }`}>
                        {src.verificationStatus === "VERIFIED"
                          ? "✓ Verified Source"
                          : src.verificationStatus === "REJECTED"
                          ? "✕ Source Rejected"
                          : "◷ Pending Verification"}
                      </span>
                    </div>
                    {src.documentTitle && (
                      <div className="text-[#5a6e5c]">Doc: {src.documentTitle}</div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[var(--gold)] hover:underline inline-flex items-center gap-1 break-all text-[11px]"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span className="truncate max-w-[200px]">{src.url}</span>
                      </a>
                      {src.verificationStatus !== "VERIFIED" && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const updated = await insightSubmissionService.verifySource(selectedSub._id, idx);
                              setSelectedSub(updated);
                              setMessage(`Source #${idx + 1} marked as VERIFIED.`);
                            } catch (err: any) {
                              setMessage(`Error verifying source: ${err.response?.data?.message || err.message}`);
                            }
                          }}
                          className="px-2 py-1 bg-emerald-700 text-white rounded text-[10px] font-semibold hover:bg-emerald-800 cursor-pointer shrink-0"
                        >
                          Verify Source
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Moderator inputs & Action Buttons */}
          <div className="space-y-3 pt-4 border-t border-[var(--border-dk)]">
            <label className="text-xs font-semibold text-[var(--ink)] block">
              Moderator Notes & Feedback
            </label>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Record verification logs or write reasons for declining..."
              className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
            />

            <div className="flex justify-end gap-3 pt-2">
              {activeTab === "PENDING_REVIEW" && (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setConfirmModal({ isOpen: true, type: "REJECT", targetId: selectedSub._id })}
                    className="text-xs text-rose-700 border-rose-300 hover:bg-rose-50"
                  >
                    Decline
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => setConfirmModal({ isOpen: true, type: "APPROVE", targetId: selectedSub._id })}
                    className="text-xs bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)] font-semibold"
                  >
                    Approve & Publish
                  </Button>
                </>
              )}

              {activeTab === "APPROVED" && (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setConfirmModal({ isOpen: true, type: "ARCHIVE", targetId: selectedSub._id })}
                    className="text-xs text-[#5a6e5c]"
                  >
                    Archive
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setConfirmModal({ isOpen: true, type: "DELETE", targetId: selectedSub._id })}
                    className="text-xs text-rose-700 border-rose-300 hover:bg-rose-50"
                  >
                    Delete
                  </Button>
                </>
              )}

              {activeTab === "REJECTED" && (
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setConfirmModal({ isOpen: true, type: "APPROVE", targetId: selectedSub._id })}
                  className="text-xs bg-[var(--gold)] text-[var(--ink)] font-semibold"
                >
                  Restore & Publish
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Submitted Insights List (Full Width Below Detail View) */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-[var(--border-dk)] bg-[var(--cream)]/30 flex items-center justify-between">
          <h3 className="font-serif-display text-base text-[var(--ink)]">
            Submitted Insights ({submissions.length})
          </h3>
          {selectedSub && (
            <span className="text-xs text-[#5a6e5c]">
              Currently reviewing: <span className="font-semibold text-[var(--ink)]">{selectedSub.title}</span>
            </span>
          )}
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <Spinner size={24} />
          </div>
        ) : submissions.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#5a6e5c]">
            No submissions found in {activeTab.replace(/_/g, " ")} queue.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-dk)] bg-white">
            {submissions.map((sub) => (
              <div
                key={sub._id}
                onClick={() => {
                  setSelectedSub(sub);
                  setAdminNotes(sub.adminNotes || "");
                }}
                className={`p-4 cursor-pointer transition-colors text-xs space-y-2 ${
                  selectedSub?._id === sub._id ? "bg-[var(--cream)] border-l-4 border-[var(--gold)]" : "hover:bg-[var(--cream)]/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--ink)] text-sm truncate">
                    {sub.title}
                  </span>
                  <span className="text-[10px] text-[#8a9e8c] shrink-0">
                    {formatDate(sub.updatedAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#5a6e5c]">
                  <span>By: {sub.author?.fullName || "Contributor"}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="bg-[var(--cream)] px-2 py-0.5 rounded font-medium border border-[var(--border-dk)]">
                      {sub.contentType.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Confirmation Dialog Modal */}
      {confirmModal?.isOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <Card className="max-w-sm w-full p-6 space-y-4 shadow-xl border border-[var(--border-dk)] animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif-display text-lg text-[var(--ink)]">Confirm Moderation Action</h3>
                <p className="text-xs text-[#5a6e5c] leading-relaxed">
                  {confirmModal.type === "APPROVE" && "Approve this Insight for publication? It will immediately become public and RAG knowledge indexing will begin."}
                  {confirmModal.type === "REJECT" && "Decline this Insight submission? It will be returned to the contributor with notes."}
                  {confirmModal.type === "ARCHIVE" && "Archive this Insight? This removes it from public listings and ChromaDB vector search."}
                  {confirmModal.type === "DELETE" && "Hard delete this Insight submission record? This action is irreversible."}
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
