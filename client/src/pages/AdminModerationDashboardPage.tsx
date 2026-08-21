import React, { useEffect, useState } from "react";
import { moderationService, type ModerationSummary, type ModerationLogItem } from "../services/moderationService";
import { contributorService, type ContributorRequest, type ContributorRequestStatus } from "../services/contributorService";
import { insightSubmissionService, type InsightSubmission, type SubmissionStatus } from "../services/insightSubmissionService";
import { forumService, type ForumPost } from "../services/forumService";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { SectionHeader, Spinner } from "../components/ui/CommonUI";
import { Badge } from "../components/ui/Badge";
import {
  Shield,
  FileText,
  MessageSquare,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Ban,
  Eye,
  History,
  BookOpen,
} from "lucide-react";

type ActiveTab = "OVERVIEW" | "CONTRIBUTORS" | "INSIGHTS" | "COMMUNITY" | "LOGS";

export const AdminModerationDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("OVERVIEW");
  const [summary, setSummary] = useState<ModerationSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  // Contributor Requests tab state
  const [requests, setRequests] = useState<ContributorRequest[]>([]);
  const [contribStatusFilter, setContribStatusFilter] = useState<ContributorRequestStatus>("PENDING");
  const [contribLoading, setContribLoading] = useState(false);
  const [selectedReq, setSelectedReq] = useState<ContributorRequest | null>(null);

  // Insight Submissions tab state
  const [insights, setInsights] = useState<InsightSubmission[]>([]);
  const [insightStatusFilter, setInsightStatusFilter] = useState<SubmissionStatus>("PENDING_REVIEW");
  const [insightLoading, setInsightLoading] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<InsightSubmission | null>(null);

  // Community Posts tab state
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [postStatusFilter, setPostStatusFilter] = useState<string>("PENDING_REVIEW");
  const [postsLoading, setPostsLoading] = useState(false);
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);

  // Moderation Audit Logs state
  const [logs, setLogs] = useState<ModerationLogItem[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  // Modals & Action loading
  const [notesInput, setNotesInput] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // ── Fetch Summary ──────────────────────────────────────────────────────────
  const fetchSummary = async () => {
    setSummaryLoading(true);
    try {
      const data = await moderationService.getSummary();
      setSummary(data);
    } catch (err) {
      console.error("Error fetching summary:", err);
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  // ── Tab Data Loaders ───────────────────────────────────────────────────────
  const fetchContributors = async () => {
    setContribLoading(true);
    try {
      const data = await contributorService.getAdminRequests({ status: contribStatusFilter });
      setRequests(data.requests || []);
    } catch (err) {
      console.error("Error loading contributors:", err);
    } finally {
      setContribLoading(false);
    }
  };

  const fetchInsights = async () => {
    setInsightLoading(true);
    try {
      const data = await insightSubmissionService.getAdminSubmissions({ status: insightStatusFilter });
      setInsights(data.submissions || []);
    } catch (err) {
      console.error("Error loading insights:", err);
    } finally {
      setInsightLoading(false);
    }
  };

  const fetchPosts = async () => {
    setPostsLoading(true);
    try {
      const data = await forumService.getAdminPosts({ status: postStatusFilter });
      setPosts(data.posts || []);
    } catch (err) {
      console.error("Error loading community posts:", err);
    } finally {
      setPostsLoading(false);
    }
  };

  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const data = await moderationService.getLogs({ limit: 50 });
      setLogs(data.logs || []);
    } catch (err) {
      console.error("Error loading moderation logs:", err);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "CONTRIBUTORS") fetchContributors();
    if (activeTab === "INSIGHTS") fetchInsights();
    if (activeTab === "COMMUNITY") fetchPosts();
    if (activeTab === "LOGS") fetchLogs();
  }, [activeTab, contribStatusFilter, insightStatusFilter, postStatusFilter]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    fetchSummary();
    setTimeout(() => setToastMessage(null), 4000);
  };

  // ── Contributor Actions ────────────────────────────────────────────────────
  const handleApproveContributor = async (id: string) => {
    setActionLoading(true);
    try {
      await contributorService.approveRequest(id, notesInput || "Credibility verified by Admin.");
      showToast("Contributor approved successfully.");
      setSelectedReq(null);
      setNotesInput("");
      fetchContributors();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectContributor = async (id: string) => {
    setActionLoading(true);
    try {
      await contributorService.rejectRequest(id, notesInput || "Credibility requirements not met.");
      showToast("Contributor request rejected.");
      setSelectedReq(null);
      setNotesInput("");
      fetchContributors();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSuspendContributor = async (id: string) => {
    setActionLoading(true);
    try {
      await contributorService.suspendRequest(id, notesInput || "Contributor access suspended.");
      showToast("Contributor access suspended.");
      setSelectedReq(null);
      setNotesInput("");
      fetchContributors();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  // ── Insight Actions ────────────────────────────────────────────────────────
  const handleApproveInsight = async (id: string) => {
    setActionLoading(true);
    try {
      await insightSubmissionService.approveSubmission(id, notesInput || "Approved for publishing.");
      showToast("Insight approved! Knowledge article published & RAG indexing queued.");
      setSelectedInsight(null);
      setNotesInput("");
      fetchInsights();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Approval failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectInsight = async (id: string) => {
    setActionLoading(true);
    try {
      await insightSubmissionService.rejectSubmission(id, notesInput || "Submission rejected.");
      showToast("Insight submission rejected.");
      setSelectedInsight(null);
      setNotesInput("");
      fetchInsights();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Action failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleVerifySource = async (submissionId: string, idx: number) => {
    setActionLoading(true);
    try {
      const updated = await insightSubmissionService.verifySource(submissionId, idx);
      setSelectedInsight(updated);
      showToast("Source verified successfully.");
      fetchInsights();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Source verification failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSource = async (submissionId: string, idx: number) => {
    setActionLoading(true);
    try {
      const updated = await insightSubmissionService.rejectSource(submissionId, idx, notesInput || "Unverifiable URL");
      setSelectedInsight(updated);
      showToast("Source reference rejected.");
      fetchInsights();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Source rejection failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRetriggerRAG = async (submissionId: string) => {
    setActionLoading(true);
    try {
      await insightSubmissionService.retriggerRAGIndex(submissionId);
      showToast("RAG indexing retriggered for vector database.");
      fetchInsights();
    } catch (err: any) {
      showToast(err.response?.data?.message || "RAG retrigger failed.");
    } finally {
      setActionLoading(false);
    }
  };

  // ── Community Post Actions ─────────────────────────────────────────────────
  const handleApprovePost = async (id: string) => {
    setActionLoading(true);
    try {
      await forumService.approvePostAdmin(id);
      showToast("Community post approved and published.");
      setSelectedPost(null);
      fetchPosts();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Approval failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectPost = async (id: string) => {
    setActionLoading(true);
    try {
      await forumService.rejectPostAdmin(id, notesInput || "Content violates community standards.");
      showToast("Community post rejected.");
      setSelectedPost(null);
      setNotesInput("");
      fetchPosts();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Rejection failed.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <SectionHeader
        kicker="Platform Moderation Console"
        title="Content Governance & Moderation"
        description="Verify contributor credibility, review user Insights, moderate community discussions, and monitor RAG indexing pipeline health."
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-[var(--r)] flex items-center justify-between animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-xs font-semibold text-emerald-700 underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
        <Card
          onClick={() => setActiveTab("CONTRIBUTORS")}
          className={`p-4 cursor-pointer transition-all border ${
            activeTab === "CONTRIBUTORS" ? "border-[var(--gold)] bg-[rgba(201,168,76,0.08)] shadow-sm" : "hover:border-[var(--sage)]"
          }`}
        >
          <div className="flex items-center justify-between text-[#5a6e5c] mb-1">
            <span className="text-xs font-semibold">Pending Contributors</span>
            <Shield className="w-4 h-4 text-[var(--gold)]" />
          </div>
          <div className="text-2xl font-serif-display text-[var(--ink)]">
            {summaryLoading ? <Spinner size={16} /> : summary?.pendingContributors ?? 0}
          </div>
          <p className="text-[10px] text-[#5a6e5c] mt-1">Awaiting credibility check</p>
        </Card>

        <Card
          onClick={() => setActiveTab("INSIGHTS")}
          className={`p-4 cursor-pointer transition-all border ${
            activeTab === "INSIGHTS" ? "border-[var(--gold)] bg-[rgba(201,168,76,0.08)] shadow-sm" : "hover:border-[var(--sage)]"
          }`}
        >
          <div className="flex items-center justify-between text-[#5a6e5c] mb-1">
            <span className="text-xs font-semibold">Pending Insights</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-serif-display text-[var(--ink)]">
            {summaryLoading ? <Spinner size={16} /> : summary?.pendingInsights ?? 0}
          </div>
          <p className="text-[10px] text-[#5a6e5c] mt-1">Educational submissions</p>
        </Card>

        <Card
          onClick={() => setActiveTab("COMMUNITY")}
          className={`p-4 cursor-pointer transition-all border ${
            activeTab === "COMMUNITY" ? "border-[var(--gold)] bg-[rgba(201,168,76,0.08)] shadow-sm" : "hover:border-[var(--sage)]"
          }`}
        >
          <div className="flex items-center justify-between text-[#5a6e5c] mb-1">
            <span className="text-xs font-semibold">Pending Community</span>
            <MessageSquare className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-serif-display text-[var(--ink)]">
            {summaryLoading ? <Spinner size={16} /> : summary?.pendingCommunityPosts ?? 0}
          </div>
          <p className="text-[10px] text-[#5a6e5c] mt-1">Forum posts awaiting review</p>
        </Card>

        <Card className="p-4 border border-[var(--border-dk)]">
          <div className="flex items-center justify-between text-[#5a6e5c] mb-1">
            <span className="text-xs font-semibold">Pending Sources</span>
            <BookOpen className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-serif-display text-[var(--ink)]">
            {summaryLoading ? <Spinner size={16} /> : summary?.pendingSources ?? 0}
          </div>
          <p className="text-[10px] text-[#5a6e5c] mt-1">References to verify</p>
        </Card>

        <Card className="p-4 border border-amber-200 bg-amber-50/50">
          <div className="flex items-center justify-between text-amber-800 mb-1">
            <span className="text-xs font-semibold">RAG Index Failures</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-serif-display text-amber-900">
            {summaryLoading ? <Spinner size={16} /> : summary?.indexingFailures ?? 0}
          </div>
          <p className="text-[10px] text-amber-700 mt-1">Vector sync warnings</p>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-[var(--border-dk)] gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab("OVERVIEW")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "OVERVIEW"
              ? "border-[var(--gold)] text-[var(--ink)] bg-[var(--cream)]/60"
              : "border-transparent text-[#5a6e5c] hover:text-[var(--ink)]"
          }`}
        >
          Moderation Hub Overview
        </button>

        <button
          onClick={() => setActiveTab("CONTRIBUTORS")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === "CONTRIBUTORS"
              ? "border-[var(--gold)] text-[var(--ink)] bg-[var(--cream)]/60"
              : "border-transparent text-[#5a6e5c] hover:text-[var(--ink)]"
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Contributors</span>
          {summary && summary.pendingContributors > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
              {summary.pendingContributors}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("INSIGHTS")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === "INSIGHTS"
              ? "border-[var(--gold)] text-[var(--ink)] bg-[var(--cream)]/60"
              : "border-transparent text-[#5a6e5c] hover:text-[var(--ink)]"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>User Insights</span>
          {summary && summary.pendingInsights > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
              {summary.pendingInsights}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("COMMUNITY")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === "COMMUNITY"
              ? "border-[var(--gold)] text-[var(--ink)] bg-[var(--cream)]/60"
              : "border-transparent text-[#5a6e5c] hover:text-[var(--ink)]"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Community Posts</span>
          {summary && summary.pendingCommunityPosts > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
              {summary.pendingCommunityPosts}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("LOGS")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === "LOGS"
              ? "border-[var(--gold)] text-[var(--ink)] bg-[var(--cream)]/60"
              : "border-transparent text-[#5a6e5c] hover:text-[var(--ink)]"
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Audit Logs</span>
        </button>
      </div>

      {/* ── TAB 1: OVERVIEW ────────────────────────────────────────────────── */}
      {activeTab === "OVERVIEW" && (
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="font-serif-display text-lg text-[var(--ink)] mb-2">EasiTex Governance Workflow</h3>
            <p className="text-xs text-[#5a6e5c] leading-relaxed mb-4">
              EasiTex enforces strict credibility standards to ensure that public sustainability content and EasiTex AI knowledge sources remain accurate, verified, and transparent.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-3.5 rounded-[var(--r)] bg-[var(--cream)] border border-[var(--border-dk)] text-xs space-y-1">
                <div className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[var(--gold)] text-[var(--ink)] flex items-center justify-center text-[10px] font-bold">1</span>
                  <span>Contributor Review</span>
                </div>
                <p className="text-[#5a6e5c]">Verify professional bio, credentials, organization, and LinkedIn link before granting content creation access.</p>
              </div>

              <div className="p-3.5 rounded-[var(--r)] bg-[var(--cream)] border border-[var(--border-dk)] text-xs space-y-1">
                <div className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[var(--gold)] text-[var(--ink)] flex items-center justify-center text-[10px] font-bold">2</span>
                  <span>Source Verification</span>
                </div>
                <p className="text-[#5a6e5c]">Check referenced regulation links, ISO standards, EUR-Lex codes, or peer-reviewed papers for authenticity.</p>
              </div>

              <div className="p-3.5 rounded-[var(--r)] bg-[var(--cream)] border border-[var(--border-dk)] text-xs space-y-1">
                <div className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[var(--gold)] text-[var(--ink)] flex items-center justify-center text-[10px] font-bold">3</span>
                  <span>Content Approval</span>
                </div>
                <p className="text-[#5a6e5c]">Approve educational Insights and Community discussions for public publication on the platform.</p>
              </div>

              <div className="p-3.5 rounded-[var(--r)] bg-[var(--cream)] border border-[var(--border-dk)] text-xs space-y-1">
                <div className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[var(--gold)] text-[var(--ink)] flex items-center justify-center text-[10px] font-bold">4</span>
                  <span>RAG Vector Sync</span>
                </div>
                <p className="text-[#5a6e5c]">Approved educational articles automatically index into ChromaDB to power EasiTex AI Assistant query answers.</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB 2: CONTRIBUTORS ────────────────────────────────────────────── */}
      {activeTab === "CONTRIBUTORS" && (
        <div className="space-y-4">
          <div className="flex gap-2 border-b border-[var(--border-dk)] pb-2">
            {(["PENDING", "APPROVED", "REJECTED", "SUSPENDED"] as ContributorRequestStatus[]).map((st) => (
              <button
                key={st}
                onClick={() => setContribStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[var(--r)] transition-all cursor-pointer ${
                  contribStatusFilter === st ? "bg-[var(--ink)] text-white" : "bg-[var(--cream)] text-[#5a6e5c] hover:text-[var(--ink)]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {contribLoading ? (
            <div className="p-8 text-center"><Spinner size={24} /></div>
          ) : requests.length === 0 ? (
            <Card className="p-8 text-center text-xs text-[#5a6e5c]">
              <Shield className="w-8 h-8 mx-auto text-[var(--sage)]/40 mb-2" />
              <p className="font-semibold text-[var(--ink)]">No contributor applications in {contribStatusFilter} state.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {requests.map((req) => (
                <Card key={req._id} className="p-4 hover:border-[var(--gold)] transition-colors">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[var(--ink)]">{req.user?.fullName}</span>
                        <span className="text-xs text-[#5a6e5c]">({req.user?.email})</span>
                        <Badge variant={req.status === "APPROVED" ? "success" : req.status === "PENDING" ? "warning" : "error"}>
                          {req.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#5a6e5c]">
                        <strong className="text-[var(--ink)]">Organization:</strong> {req.organization} · <strong className="text-[var(--ink)]">Source of Credibility:</strong> {req.sourceOfCredibility}
                      </p>
                      <p className="text-xs text-[#5a6e5c] line-clamp-1">{req.professionalBackground}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="secondary" size="sm" onClick={() => setSelectedReq(req)}>
                        <Eye className="w-3.5 h-3.5 mr-1" /> Review Application
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Contributor Review Modal */}
          {selectedReq && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in duration-150">
                <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-3">
                  <h3 className="font-serif-display text-lg text-[var(--ink)]">Contributor Credibility Application</h3>
                  <button onClick={() => setSelectedReq(null)} className="p-1 text-[#5a6e5c] hover:text-[var(--ink)] cursor-pointer">
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">Applicant</span>
                    <p className="font-semibold text-sm text-[var(--ink)]">{selectedReq.user?.fullName} ({selectedReq.user?.email})</p>
                    <p className="text-[#5a6e5c]">Role: {selectedReq.user?.role}</p>
                  </div>

                  <div>
                    <span className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">Organization</span>
                    <p className="text-[var(--ink)] font-medium">{selectedReq.organization}</p>
                  </div>

                  <div>
                    <span className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">Professional Background</span>
                    <p className="text-[var(--ink)] leading-relaxed bg-[var(--cream)] p-3 rounded-[var(--r)]">{selectedReq.professionalBackground}</p>
                  </div>

                  <div>
                    <span className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">Areas of Expertise</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedReq.areasOfExpertise.map((exp, i) => (
                        <span key={i} className="px-2 py-0.5 bg-[var(--sage-lt)]/30 border border-[var(--border-dk)] rounded text-[11px] text-[var(--ink)]">
                          {exp}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">Reason for Contribution</span>
                    <p className="text-[var(--ink)] leading-relaxed">{selectedReq.reasonForContribution}</p>
                  </div>

                  <div>
                    <span className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">LinkedIn / Credibility URL</span>
                    <a href={selectedReq.sourceOfCredibility} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1 font-medium">
                      {selectedReq.sourceOfCredibility} <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div>
                    <label className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">Admin Moderation Notes</label>
                    <textarea
                      rows={2}
                      value={notesInput}
                      onChange={(e) => setNotesInput(e.target.value)}
                      placeholder="Add administrative review notes or rejection reason..."
                      className="w-full p-2.5 border border-[var(--border-dk)] rounded-[var(--r)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--gold)]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-dk)]">
                  <Button variant="secondary" size="sm" onClick={() => setSelectedReq(null)}>
                    Cancel
                  </Button>

                  {selectedReq.status !== "REJECTED" && (
                    <Button variant="outline" size="sm" disabled={actionLoading} onClick={() => handleRejectContributor(selectedReq._id)} className="border-rose-300 text-rose-700 hover:bg-rose-50">
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Reject Application
                    </Button>
                  )}

                  {selectedReq.status === "APPROVED" && (
                    <Button variant="outline" size="sm" disabled={actionLoading} onClick={() => handleSuspendContributor(selectedReq._id)} className="border-amber-300 text-amber-800 hover:bg-amber-50">
                      <Ban className="w-3.5 h-3.5 mr-1" /> Suspend Contributor
                    </Button>
                  )}

                  {selectedReq.status !== "APPROVED" && (
                    <Button size="sm" disabled={actionLoading} onClick={() => handleApproveContributor(selectedReq._id)} className="bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)]">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve Contributor
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: INSIGHT SUBMISSIONS ─────────────────────────────────────── */}
      {activeTab === "INSIGHTS" && (
        <div className="space-y-4">
          <div className="flex gap-2 border-b border-[var(--border-dk)] pb-2">
            {(["PENDING_REVIEW", "APPROVED", "REJECTED", "ARCHIVED"] as SubmissionStatus[]).map((st) => (
              <button
                key={st}
                onClick={() => setInsightStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[var(--r)] transition-all cursor-pointer ${
                  insightStatusFilter === st ? "bg-[var(--ink)] text-white" : "bg-[var(--cream)] text-[#5a6e5c] hover:text-[var(--ink)]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {insightLoading ? (
            <div className="p-8 text-center"><Spinner size={24} /></div>
          ) : insights.length === 0 ? (
            <Card className="p-8 text-center text-xs text-[#5a6e5c]">
              <FileText className="w-8 h-8 mx-auto text-[var(--sage)]/40 mb-2" />
              <p className="font-semibold text-[var(--ink)]">No Insight submissions in {insightStatusFilter} state.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {insights.map((ins) => (
                <Card key={ins._id} className="p-4 hover:border-[var(--gold)] transition-colors">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[var(--ink)]">{ins.title}</span>
                        <Badge variant={ins.status === "APPROVED" ? "success" : ins.status === "PENDING_REVIEW" ? "warning" : "error"}>
                          {ins.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#5a6e5c]">
                        Author: <strong className="text-[var(--ink)]">{ins.author?.fullName}</strong> · Category: <strong className="text-[var(--ink)]">{ins.category}</strong> · Sources: {ins.sources?.length ?? 0}
                      </p>
                      <p className="text-xs text-[#5a6e5c] line-clamp-1">{ins.summary}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {ins.status === "APPROVED" && (
                        <Button size="sm" variant="outline" onClick={() => handleRetriggerRAG(ins._id)} title="Re-sync to ChromaDB">
                          <RefreshCw className="w-3.5 h-3.5 mr-1" /> Sync RAG
                        </Button>
                      )}
                      <Button variant="secondary" size="sm" onClick={() => setSelectedInsight(ins)}>
                        <Eye className="w-3.5 h-3.5 mr-1" /> Review Content
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Insight Review Modal */}
          {selectedInsight && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl max-w-3xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in duration-150">
                <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-3">
                  <div>
                    <h3 className="font-serif-display text-lg text-[var(--ink)]">{selectedInsight.title}</h3>
                    <p className="text-xs text-[#5a6e5c]">Submitted by {selectedInsight.author?.fullName} ({selectedInsight.author?.email})</p>
                  </div>
                  <button onClick={() => setSelectedInsight(null)} className="p-1 text-[#5a6e5c] hover:text-[var(--ink)] cursor-pointer">
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">Executive Summary</span>
                    <p className="text-[var(--ink)] bg-[var(--cream)] p-3 rounded-[var(--r)] leading-relaxed font-sans-ui">{selectedInsight.summary}</p>
                  </div>

                  <div>
                    <span className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">Article Body Content</span>
                    <div className="p-3 border border-[var(--border-dk)] rounded-[var(--r)] max-h-60 overflow-y-auto leading-relaxed whitespace-pre-wrap font-sans-ui text-[var(--ink)]">
                      {selectedInsight.content}
                    </div>
                  </div>

                  <div>
                    <span className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-2">Verifiable Source References ({selectedInsight.sources?.length ?? 0})</span>
                    <div className="space-y-2">
                      {selectedInsight.sources?.map((src, i) => (
                        <div key={i} className="p-2.5 rounded-[var(--r)] bg-[var(--cream)] border border-[var(--border-dk)] flex items-center justify-between gap-2">
                          <div className="space-y-0.5 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[var(--ink)]">{src.name}</span>
                              <span className="text-[10px] text-[var(--sage)] font-semibold uppercase">[{src.sourceType}]</span>
                              <Badge variant={src.verificationStatus === "VERIFIED" ? "success" : src.verificationStatus === "REJECTED" ? "error" : "warning"}>
                                {src.verificationStatus || "PENDING"}
                              </Badge>
                            </div>
                            <a href={src.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-[11px] inline-flex items-center gap-1">
                              {src.url} <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {src.verificationStatus !== "VERIFIED" && (
                              <button onClick={() => handleVerifySource(selectedInsight._id, i)} className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-semibold cursor-pointer">
                                Verify Source
                              </button>
                            )}
                            {src.verificationStatus !== "REJECTED" && (
                              <button onClick={() => handleRejectSource(selectedInsight._id, i)} className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] font-semibold cursor-pointer">
                                Reject Source
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[#5a6e5c] font-semibold uppercase tracking-wider block mb-1">Admin Notes</label>
                    <textarea
                      rows={2}
                      value={notesInput}
                      onChange={(e) => setNotesInput(e.target.value)}
                      placeholder="Add review notes or rejection reason..."
                      className="w-full p-2.5 border border-[var(--border-dk)] rounded-[var(--r)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--gold)]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-dk)]">
                  <Button variant="secondary" size="sm" onClick={() => setSelectedInsight(null)}>
                    Cancel
                  </Button>

                  {selectedInsight.status !== "REJECTED" && (
                    <Button variant="outline" size="sm" disabled={actionLoading} onClick={() => handleRejectInsight(selectedInsight._id)} className="border-rose-300 text-rose-700 hover:bg-rose-50">
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Reject Submission
                    </Button>
                  )}

                  {selectedInsight.status !== "APPROVED" && (
                    <Button size="sm" disabled={actionLoading} onClick={() => handleApproveInsight(selectedInsight._id)} className="bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)]">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve & Publish to AI Vector DB
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 4: COMMUNITY POSTS ─────────────────────────────────────────── */}
      {activeTab === "COMMUNITY" && (
        <div className="space-y-4">
          <div className="flex gap-2 border-b border-[var(--border-dk)] pb-2">
            {(["PENDING_REVIEW", "PUBLISHED", "REJECTED", "HIDDEN"] as string[]).map((st) => (
              <button
                key={st}
                onClick={() => setPostStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[var(--r)] transition-all cursor-pointer ${
                  postStatusFilter === st ? "bg-[var(--ink)] text-white" : "bg-[var(--cream)] text-[#5a6e5c] hover:text-[var(--ink)]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {postsLoading ? (
            <div className="p-8 text-center"><Spinner size={24} /></div>
          ) : posts.length === 0 ? (
            <Card className="p-8 text-center text-xs text-[#5a6e5c]">
              <MessageSquare className="w-8 h-8 mx-auto text-[var(--sage)]/40 mb-2" />
              <p className="font-semibold text-[var(--ink)]">No community posts in {postStatusFilter} state.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {posts.map((post) => (
                <Card key={post._id} className="p-4 hover:border-[var(--gold)] transition-colors">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[var(--ink)]">{post.title}</span>
                        <Badge variant={post.status === "PUBLISHED" ? "success" : post.status === "PENDING_REVIEW" ? "warning" : "error"}>
                          {post.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#5a6e5c]">
                        Author: <strong className="text-[var(--ink)]">{post.author?.fullName}</strong> · Category: <strong className="text-[var(--ink)]">{post.category}</strong>
                      </p>
                      <p className="text-xs text-[#5a6e5c] line-clamp-1">{post.content}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {post.status === "PENDING_REVIEW" && (
                        <>
                          <Button size="sm" onClick={() => handleApprovePost(post._id)} disabled={actionLoading} className="bg-emerald-600 text-white hover:bg-emerald-700">
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setSelectedPost(post)} className="border-rose-300 text-rose-700 hover:bg-rose-50">
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Reject Post Modal */}
          {selectedPost && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 animate-in fade-in duration-150">
                <h3 className="font-serif-display text-lg text-[var(--ink)]">Reject Community Post</h3>
                <p className="text-xs text-[#5a6e5c]">Provide a reason for rejecting "{selectedPost.title}":</p>
                <textarea
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Enter rejection reason for author..."
                  className="w-full p-2.5 border border-[var(--border-dk)] rounded-[var(--r)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--gold)]"
                />
                <div className="flex items-center justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setSelectedPost(null)}>
                    Cancel
                  </Button>
                  <Button size="sm" disabled={actionLoading} onClick={() => handleRejectPost(selectedPost._id)} className="bg-rose-600 text-white hover:bg-rose-700">
                    Confirm Rejection
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 5: AUDIT LOGS ──────────────────────────────────────────────── */}
      {activeTab === "LOGS" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-display text-base text-[var(--ink)]">Moderation Audit Logs</h3>
            <Button size="sm" variant="outline" onClick={fetchLogs}>
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh Logs
            </Button>
          </div>

          {logsLoading ? (
            <div className="p-8 text-center"><Spinner size={24} /></div>
          ) : logs.length === 0 ? (
            <Card className="p-8 text-center text-xs text-[#5a6e5c]">
              <History className="w-8 h-8 mx-auto text-[var(--sage)]/40 mb-2" />
              <p className="font-semibold text-[var(--ink)]">No moderation audit entries found.</p>
            </Card>
          ) : (
            <Card className="p-0 overflow-hidden border border-[var(--border-dk)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--cream)] border-b border-[var(--border-dk)] text-[#5a6e5c]">
                    <tr>
                      <th className="p-3">Timestamp</th>
                      <th className="p-3">Performed By</th>
                      <th className="p-3">Entity Type</th>
                      <th className="p-3">Action</th>
                      <th className="p-3">State Transition</th>
                      <th className="p-3">Notes / Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-dk)]">
                    {logs.map((log) => (
                      <tr key={log._id} className="hover:bg-[var(--cream)]/40">
                        <td className="p-3 text-[#5a6e5c] whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="p-3 font-semibold text-[var(--ink)] whitespace-nowrap">
                          {log.performedBy?.fullName || "System"}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-[10px] font-semibold text-[var(--ink)]">
                            {log.entityType}
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap font-semibold">
                          <Badge variant={log.action.includes("APPROVE") || log.action.includes("VERIFIED") ? "success" : log.action.includes("REJECT") || log.action.includes("SUSPEND") ? "error" : "neutral"}>
                            {log.action}
                          </Badge>
                        </td>
                        <td className="p-3 text-[#5a6e5c] whitespace-nowrap">
                          {log.previousStatus || "N/A"} → <strong className="text-[var(--ink)]">{log.newStatus || "N/A"}</strong>
                        </td>
                        <td className="p-3 text-[#5a6e5c] max-w-xs truncate">
                          {log.reason || "No notes"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
