import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { insightSubmissionService, type InsightSubmission } from "../services/insightSubmissionService";
import { forumService, type ForumPost } from "../services/forumService";
import { contributorService, type ContributorStatusResponse } from "../services/contributorService";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { SectionHeader, Spinner } from "../components/ui/CommonUI";
import { Badge } from "../components/ui/Badge";
import { FileEdit, AlertCircle, FileText, Plus, ShieldCheck, Clock, MessageSquare, Ban } from "lucide-react";

export const ContributorDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<InsightSubmission[]>([]);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [statusInfo, setStatusInfo] = useState<ContributorStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"INSIGHTS" | "COMMUNITY">("INSIGHTS");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [subs, st, userPosts] = await Promise.all([
        insightSubmissionService.getMySubmissions(),
        contributorService.getStatus(),
        forumService.getPosts({ limit: 50 }),
      ]);
      setSubmissions(subs || []);
      setStatusInfo(st);
      // Filter community posts for user if logged in
      setPosts(userPosts.data || []);
    } catch (err) {
      console.error("Error loading contributor dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Spinner size={32} />
      </div>
    );
  }

  const drafts = submissions.filter((s) => s.status === "DRAFT").length;
  const pending = submissions.filter((s) => s.status === "PENDING_REVIEW").length;
  const approved = submissions.filter((s) => s.status === "APPROVED").length;
  const rejected = submissions.filter((s) => s.status === "REJECTED").length;

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-6 animate-in fade-in duration-200 p-1 sm:p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <SectionHeader kicker="Contributor Hub" title="My Contributions" description="Track your educational Insights, technical guides, and community discussions." />
        <div className="flex items-center gap-2">
          {statusInfo?.canPublish ? (
            <>
              <Link to="/insights/contribute">
                <Button variant="primary" className="text-xs bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)]" icon={<Plus className="w-4 h-4" />}>
                  Write an Insight
                </Button>
              </Link>
              <Link to="/community">
                <Button variant="secondary" className="text-xs" icon={<MessageSquare className="w-4 h-4" />}>
                  Create Post
                </Button>
              </Link>
            </>
          ) : (
            <Link to="/contributor/request">
              <Button variant="primary" className="text-xs">
                Become a Contributor
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Credibility Status Banner */}
      <Card className="p-4 bg-[var(--cream)] border border-[var(--border-dk)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-full bg-white border border-[var(--border-dk)]">
            {statusInfo?.status === "APPROVED" ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            ) : statusInfo?.status === "PENDING" ? (
              <Clock className="w-5 h-5 text-amber-600" />
            ) : statusInfo?.status === "SUSPENDED" ? (
              <Ban className="w-5 h-5 text-amber-800" />
            ) : (
              <AlertCircle className="w-5 h-5 text-[#5a6e5c]" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm text-[var(--ink)]">Credibility Status</h4>
              <Badge variant={statusInfo?.status === "APPROVED" ? "success" : statusInfo?.status === "PENDING" ? "warning" : "neutral"}>
                {statusInfo?.status === "APPROVED" ? "✓ Contributor Approved" : statusInfo?.status === "PENDING" ? "Pending Review" : statusInfo?.status === "SUSPENDED" ? "Suspended" : "Not Verified"}
              </Badge>
            </div>
            <p className="text-xs text-[#5a6e5c] mt-0.5">
              {statusInfo?.status === "APPROVED"
                ? "You are authorized to publish technical Insights and lead factual community discussions."
                : statusInfo?.status === "PENDING"
                ? "Your contributor credibility application is being reviewed by the EasiTex governance team."
                : statusInfo?.status === "SUSPENDED"
                ? "Contributor access is currently suspended by administration."
                : "Submit professional information to unlock technical publishing privileges."}
            </p>
          </div>
        </div>

        {statusInfo?.status !== "APPROVED" && (
          <Link to="/contributor/request">
            <Button size="sm" variant="outline" className="text-xs shrink-0">
              {statusInfo?.status === "PENDING" ? "View Application" : "Apply for Contributor Access"}
            </Button>
          </Link>
        )}
      </Card>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col justify-between h-20">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5a6e5c]">Drafts</span>
          <span className="text-2xl font-serif-display text-[var(--ink)] font-bold">{drafts}</span>
        </Card>
        <Card className="p-4 flex flex-col justify-between h-20">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">Pending Review</span>
          <span className="text-2xl font-serif-display text-amber-950 font-bold">{pending}</span>
        </Card>
        <Card className="p-4 flex flex-col justify-between h-20">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">Published Insights</span>
          <span className="text-2xl font-serif-display text-emerald-950 font-bold">{approved}</span>
        </Card>
        <Card className="p-4 flex flex-col justify-between h-20">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">Declined</span>
          <span className="text-2xl font-serif-display text-rose-950 font-bold">{rejected}</span>
        </Card>
      </div>

      {/* Section Tabs */}
      <div className="flex border-b border-[var(--border-dk)] gap-2">
        <button
          onClick={() => setActiveTab("INSIGHTS")}
          className={`px-4 py-2 text-xs font-semibold border-b-2 cursor-pointer transition-all ${
            activeTab === "INSIGHTS" ? "border-[var(--gold)] text-[var(--ink)]" : "border-transparent text-[#5a6e5c]"
          }`}
        >
          My Insights ({submissions.length})
        </button>
        <button
          onClick={() => setActiveTab("COMMUNITY")}
          className={`px-4 py-2 text-xs font-semibold border-b-2 cursor-pointer transition-all ${
            activeTab === "COMMUNITY" ? "border-[var(--gold)] text-[var(--ink)]" : "border-transparent text-[#5a6e5c]"
          }`}
        >
          My Community Discussions ({posts.length})
        </button>
      </div>

      {/* TAB 1: INSIGHTS */}
      {activeTab === "INSIGHTS" && (
        <Card className="p-0 overflow-hidden border border-[var(--border-dk)]">
          {submissions.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <FileText className="w-12 h-12 text-[#8a9e8c] mx-auto mb-2" />
              <h4 className="font-serif-display text-lg text-[var(--ink)]">No Insights submitted yet</h4>
              <p className="text-xs text-[#5a6e5c] max-w-sm mx-auto">
                Share educational articles, step-by-step ESPR compliance guides, or LCA case studies with verifiable source references.
              </p>
              {statusInfo?.canPublish && (
                <div className="pt-2">
                  <Link to="/insights/contribute">
                    <Button variant="primary" className="text-xs bg-[var(--gold)] text-[var(--ink)]" icon={<Plus className="w-4 h-4" />}>
                      Write your first Insight
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-dk)] text-[10px] uppercase font-bold tracking-wider text-[#5a6e5c] bg-[var(--cream)]/40">
                    <th className="p-3.5">Title</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Sources</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Last Updated</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-dk)] bg-white">
                  {submissions.map((sub) => {
                    const editable = sub.status === "DRAFT" || sub.status === "REJECTED" || sub.status === "PENDING_REVIEW";
                    return (
                      <tr key={sub._id} className="hover:bg-[var(--cream)]/10">
                        <td className="p-3.5 font-semibold text-[var(--ink)] max-w-xs truncate">
                          {sub.title}
                        </td>
                        <td className="p-3.5 text-[#5a6e5c]">{sub.category}</td>
                        <td className="p-3.5 text-[#5a6e5c]">{sub.sources?.length ?? 0} references</td>
                        <td className="p-3.5">
                          <Badge variant={sub.status === "APPROVED" ? "success" : sub.status === "PENDING_REVIEW" ? "warning" : "error"}>
                            {sub.status}
                          </Badge>
                        </td>
                        <td className="p-3.5 text-[#8a9e8c]">{new Date(sub.updatedAt).toLocaleDateString()}</td>
                        <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                          {editable && (
                            <Button
                              variant="secondary"
                              onClick={() => navigate(`/insights/contribute/${sub._id}`)}
                              className="!py-1 !px-2 text-[11px]"
                              icon={<FileEdit className="w-3 h-3" />}
                            >
                              Edit
                            </Button>
                          )}
                          {sub.status === "APPROVED" && (
                            <span className="text-[10px] text-[#5a6e5c] italic">Published</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* TAB 2: COMMUNITY */}
      {activeTab === "COMMUNITY" && (
        <Card className="p-0 overflow-hidden border border-[var(--border-dk)]">
          {posts.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <MessageSquare className="w-12 h-12 text-[#8a9e8c] mx-auto mb-2" />
              <h4 className="font-serif-display text-lg text-[var(--ink)]">No community discussions found</h4>
              <p className="text-xs text-[#5a6e5c] max-w-sm mx-auto">
                Engage with textile compliance leaders by starting a community discussion.
              </p>
              <div className="pt-2">
                <Link to="/community">
                  <Button variant="primary" className="text-xs" icon={<Plus className="w-4 h-4" />}>
                    Go to Community Forum
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-dk)] text-[10px] uppercase font-bold tracking-wider text-[#5a6e5c] bg-[var(--cream)]/40">
                    <th className="p-3.5">Discussion Title</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-dk)] bg-white">
                  {posts.map((post) => (
                    <tr key={post._id} className="hover:bg-[var(--cream)]/10">
                      <td className="p-3.5 font-semibold text-[var(--ink)] max-w-xs truncate">{post.title}</td>
                      <td className="p-3.5 text-[#5a6e5c]">{post.category}</td>
                      <td className="p-3.5">
                        <Badge variant={post.status === "PUBLISHED" ? "success" : post.status === "PENDING_REVIEW" ? "warning" : "error"}>
                          {post.status}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-[#8a9e8c]">{new Date(post.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
