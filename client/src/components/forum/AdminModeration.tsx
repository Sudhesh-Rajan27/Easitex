import React, { useEffect, useState } from "react";
import { useForumStore } from "../../context/useForumStore";
import type { ReportAction } from "../../services/forumService";
import { SkeletonLoader, Pagination, EmptyState } from "../ui/CommonUI";
import { Button } from "../ui/Button";
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  ArrowLeft,
  Clock,
  User,
  AlertTriangle,
  FileText,
  Check,
  Sparkles,
} from "lucide-react";

export const AdminModeration: React.FC = () => {
  const {
    adminReports,
    adminReportsPagination,
    isLoading,
    isSubmitting,
    fetchAdminReports,
    resolveAdminReport,
    setActiveTab,
  } = useForumStore();

  const [statusFilter, setStatusFilter] = useState("PENDING");

  useEffect(() => {
    fetchAdminReports(1, statusFilter);
  }, [statusFilter]);

  const [confirmAction, setConfirmAction] = useState<{
    reportId: string;
    action: "DISMISS" | "DELETE_CONTENT";
    title?: string;
  } | null>(null);

  const handleResolve = async (reportId: string, action: ReportAction) => {
    await resolveAdminReport(reportId, action);
  };

  const getReasonBadge = (reason: string) => {
    switch (reason) {
      case "SPAM":
        return { label: "SPAM", color: "bg-amber-100 text-amber-800 border-amber-300" };
      case "MISINFORMATION":
        return { label: "MISINFORMATION", color: "bg-purple-100 text-purple-800 border-purple-300" };
      case "HARASSMENT":
        return { label: "HARASSMENT", color: "bg-rose-100 text-rose-800 border-rose-300" };
      default:
        return { label: reason.replace(/_/g, " "), color: "bg-slate-100 text-slate-800 border-slate-300" };
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab("feed")}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--r)] bg-white border border-[var(--border-dk)] hover:border-[var(--gold)] text-xs text-[var(--ink)] font-semibold cursor-pointer shadow-2xs transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-[var(--gold)]" />
          <span>Back to Forum Feed</span>
        </button>

        <span className="text-xs text-[#5a6e5c] font-sans-ui flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Community Guidelines Moderation Suite</span>
        </span>
      </div>

      {/* Hero Banner Header */}
      <div className="bg-gradient-to-r from-[var(--ink)] via-[#192b1b] to-[var(--ink)] text-[var(--parchment)] p-6 sm:p-8 rounded-[var(--r-lg)] shadow-xl border border-white/10 relative overflow-hidden space-y-4">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-[var(--r-lg)] bg-[var(--gold)]/20 border border-[var(--gold)]/40 flex items-center justify-center shrink-0 shadow-inner">
              <ShieldAlert className="w-6 h-6 text-[var(--gold-lt)] animate-pulse" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--gold-lt)] mb-0.5">
                <Sparkles className="w-3 h-3 text-[var(--gold)]" /> Moderation Panel
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[var(--parchment)] tracking-tight">
                Community Forum Moderation
              </h2>
              <p className="text-xs text-[var(--sage-lt)] mt-0.5">
                Review flagged posts, evaluate report reasons, and take appropriate action to protect community integrity.
              </p>
            </div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="relative z-10 flex items-center gap-2 pt-2 border-t border-white/10 overflow-x-auto">
          {[
            { id: "PENDING", label: "Pending Review", icon: AlertTriangle, color: "text-amber-400" },
            { id: "DISMISSED", label: "Dismissed Reports", icon: Check, color: "text-sky-400" },
            { id: "ALL", label: "All Reports History", icon: FileText, color: "text-slate-300" },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-[var(--r)] text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-[var(--gold)] text-[var(--ink)] shadow-md font-bold"
                    : "bg-white/5 hover:bg-white/10 text-[var(--sage-lt)] border border-white/10"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[var(--ink)]" : tab.color}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reports Feed Container */}
      <div className="space-y-4">
        {isLoading ? (
          <SkeletonLoader variant="card" count={3} />
        ) : adminReports.length === 0 ? (
          <div className="p-12 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] shadow-2xs text-center">
            <EmptyState
              title={`No ${statusFilter.toLowerCase()} reports`}
              description="All reported discussions in this category have been evaluated."
              icon={<CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {adminReports.map((report) => {
              const badgeStyle = getReasonBadge(report.reason);
              const isPending = report.status === "PENDING";
              return (
                <div
                  key={report._id}
                  className={`bg-white border rounded-[var(--r-lg)] p-5 space-y-4 shadow-2xs transition-all hover:shadow-md ${
                    isPending
                      ? "border-l-4 border-l-amber-500 border-[var(--border-dk)]"
                      : report.status === "RESOLVED"
                      ? "border-l-4 border-l-emerald-500 border-[var(--border-dk)]"
                      : "border-l-4 border-l-slate-400 border-[var(--border-dk)]"
                  }`}
                >
                  {/* Top Bar: Target Type & Reason Badge */}
                  <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[var(--border-dk)]">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[var(--ink)] text-[var(--parchment)]">
                        {report.targetType}
                      </span>
                      <span className={`text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded border uppercase ${badgeStyle.color}`}>
                        {badgeStyle.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-[#5a6e5c] font-sans-ui">
                      <Clock className="w-3.5 h-3.5 text-[var(--gold)]" />
                      <span>{new Date(report.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>

                  {/* Reported Target Content Details Box */}
                  {report.targetContent ? (
                    <div className="p-4 bg-[var(--cream)]/40 border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2">
                      <div className="flex items-center justify-between text-xs border-b border-[var(--border-dk)] pb-2">
                        <span className="font-bold text-[var(--ink)] uppercase tracking-wider text-[10px] font-sans-ui">
                          Reported Content Preview
                        </span>
                        {report.targetContent.author && (
                          <span className="text-xs text-[#5a6e5c] font-medium flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-[var(--sage)]" />
                            {report.targetContent.author.fullName || report.targetContent.author.name || "Member"}
                          </span>
                        )}
                      </div>

                      {report.targetContent.title && (
                        <h4 className="font-serif-display text-base text-[var(--ink)] font-bold">
                          {report.targetContent.title}
                        </h4>
                      )}

                      {report.targetContent.content && (
                        <p className="text-xs text-[#3a4c3c] line-clamp-3 leading-relaxed italic bg-white p-3 rounded-[var(--r)] border border-[var(--border-dk)]">
                          "{report.targetContent.content}"
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600 font-mono">
                      Target ID: {report.targetId} (Content deleted or moved)
                    </div>
                  )}

                  {/* Reporter Notes */}
                  {report.description && (
                    <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-[var(--r)] text-xs text-amber-900 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="font-bold uppercase text-[10px] tracking-wider text-amber-800 block font-sans-ui">
                          Reporter Note
                        </span>
                        <p className="leading-relaxed font-sans-ui">{report.description}</p>
                      </div>
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--border-dk)] text-xs">
                    <div className="flex items-center gap-2 text-[#5a6e5c]">
                      <User className="w-3.5 h-3.5 text-[var(--sage)]" />
                      <span>Reported by: <strong className="text-[var(--ink)]">{report.reporterId?.fullName || "Member"}</strong></span>
                    </div>

                    {isPending ? (
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <Button
                          variant="secondary"
                          onClick={() =>
                            setConfirmAction({
                              reportId: report._id,
                              action: "DISMISS",
                              title: report.targetContent?.title,
                            })
                          }
                          disabled={isSubmitting}
                          className="!py-1.5 !px-4 text-xs font-semibold"
                        >
                          Dismiss Report
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() =>
                            setConfirmAction({
                              reportId: report._id,
                              action: "DELETE_CONTENT",
                              title: report.targetContent?.title,
                            })
                          }
                          disabled={isSubmitting}
                          className="!py-1.5 !px-4 text-xs font-semibold shadow-xs"
                          icon={<Trash2 className="w-3.5 h-3.5" />}
                        >
                          Delete Content
                        </Button>
                      </div>
                    ) : (
                      <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                        report.status === "RESOLVED"
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-slate-100 text-slate-800 border border-slate-300"
                      }`}>
                        {report.status} ({report.actionTaken || "Completed"})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            <Pagination
              currentPage={adminReportsPagination.currentPage}
              totalPages={adminReportsPagination.totalPages}
              onPageChange={(page) => fetchAdminReports(page, statusFilter)}
            />
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className={`max-w-md w-full p-6 bg-white border shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 rounded-[var(--r-lg)] ${
            confirmAction.action === "DELETE_CONTENT" ? "border-rose-300" : "border-amber-300"
          }`}>
            <div className={`flex items-center gap-3 border-b pb-3 ${
              confirmAction.action === "DELETE_CONTENT" ? "border-rose-100" : "border-amber-100"
            }`}>
              <div className={`p-2.5 rounded-full ${
                confirmAction.action === "DELETE_CONTENT" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"
              }`}>
                {confirmAction.action === "DELETE_CONTENT" ? (
                  <Trash2 className="w-5 h-5 text-rose-700" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-amber-700" />
                )}
              </div>
              <div>
                <h3 className="font-serif-display text-lg text-[var(--ink)] font-bold">
                  {confirmAction.action === "DELETE_CONTENT" ? "Confirm Content Deletion" : "Confirm Report Dismissal"}
                </h3>
                <p className="text-xs text-[#5a6e5c]">
                  Moderation Enforcement Action
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--ink)] leading-relaxed font-sans-ui">
              {confirmAction.action === "DELETE_CONTENT" ? (
                <>
                  Are you sure you want to permanently delete this reported content{" "}
                  {confirmAction.title && <span className="font-bold text-rose-900">"{confirmAction.title}"</span>}? This action cannot be undone.
                </>
              ) : (
                <>
                  Are you sure you want to dismiss this report? The content will remain active in the community forum feed.
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--border-dk)]">
              <Button
                type="button"
                variant="secondary"
                className="text-xs font-semibold"
                onClick={() => setConfirmAction(null)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant={confirmAction.action === "DELETE_CONTENT" ? "danger" : "primary"}
                className={`text-xs font-bold ${
                  confirmAction.action === "DELETE_CONTENT" ? "" : "bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)]"
                }`}
                isLoading={isSubmitting}
                onClick={async () => {
                  await handleResolve(confirmAction.reportId, confirmAction.action as ReportAction);
                  setConfirmAction(null);
                }}
              >
                {confirmAction.action === "DELETE_CONTENT" ? "Confirm Delete" : "Confirm Dismiss"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
