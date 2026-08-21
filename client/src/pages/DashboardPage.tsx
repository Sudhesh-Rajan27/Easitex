import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../context/useAuthStore";
import { useKnowledgeStore } from "../context/useKnowledgeStore";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { KnowledgeSearch } from "../components/knowledge/KnowledgeSearch";
import { ContentTypeFilter } from "../components/knowledge/ContentTypeFilter";
import { CategoryFilter } from "../components/knowledge/CategoryFilter";
import { FeaturedArticle } from "../components/knowledge/FeaturedArticle";
import { ArticleGrid } from "../components/knowledge/ArticleGrid";
import { KnowledgeHubEmptyState } from "../components/knowledge/KnowledgeHubEmptyState";
import { KnowledgeHubSkeleton } from "../components/knowledge/KnowledgeHubSkeleton";
import { Pagination } from "../components/ui/CommonUI";
import {
  ShieldCheck,
  BarChart3,
  CalendarCheck,
  Leaf,
  Bot,
  Scale,
  Lightbulb,
  ChevronRight,
} from "lucide-react";

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  const {
    articles,
    featuredArticle,
    currentPage,
    totalPages,
    isListLoading,
    error,
    clearError,
    setFilters,
  } = useKnowledgeStore();

  useEffect(() => {
    // Initial fetch of knowledge articles for EasiTex Insights Home
    setFilters({ page: 1, contentType: "ALL", category: "ALL", search: "" });
  }, [setFilters]);

  const showEmptyState = !isListLoading && articles.length === 0 && !featuredArticle;
  const isCompany = user?.role === "COMPANY";
  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="space-y-10 animate-in fade-in duration-200 p-1 sm:p-4">
      {/* ───────────────────────────────────────────────── */}
      {/* 1. HERO HEADER — EASITEX INSIGHTS                 */}
      {/* ───────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#142216] via-[var(--ink)] to-[#1b2b1d] text-[var(--parchment)] p-8 sm:p-10 rounded-[var(--r-lg)] space-y-4 shadow-xl border border-white/10 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-3">
          <h1 className="font-serif-display text-3xl sm:text-5xl text-[var(--parchment)] leading-tight">
            EasiTex Insights
          </h1>

          <p className="text-sm sm:text-base text-[var(--gold-lt)] font-semibold italic">
            "Stay informed. Understand sustainability. Make better decisions."
          </p>

          <p className="text-xs sm:text-sm text-[var(--sage-lt)] leading-relaxed pt-1">
            Explore practical sustainability knowledge, regulatory developments, industry guidance and insights relevant to the global textile industry.
          </p>
        </div>
      </div>

      {/* Global Error Notice */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-[var(--r)] text-sm flex items-center justify-between shadow-xs">
          <span>{error}</span>
          <button onClick={clearError} className="font-semibold underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* ───────────────────────────────────────────────── */}
      {/* 2. FEATURED INSIGHT                               */}
      {/* ───────────────────────────────────────────────── */}
      {isListLoading && currentPage === 1 ? (
        <KnowledgeHubSkeleton type="featured" />
      ) : (featuredArticle || articles[0]) ? (
        <FeaturedArticle article={featuredArticle || articles[0]} />
      ) : null}

      {/* ───────────────────────────────────────────────── */}
      {/* 3. SEARCH & RESOURCE / TOPIC FILTERS               */}
      {/* ───────────────────────────────────────────────── */}
      <div className="space-y-4">
        <KnowledgeSearch />
        <ContentTypeFilter />
        <CategoryFilter />
      </div>

      {/* ───────────────────────────────────────────────── */}
      {/* 4. LATEST INSIGHTS GRID                           */}
      {/* ───────────────────────────────────────────────── */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-3">
          <h2 className="font-serif-display text-2xl text-[var(--ink)] flex items-center gap-2">
            Latest Insights
          </h2>
          <span className="text-xs text-[#5a6e5c]">Peer-reviewed technical resources</span>
        </div>

        {isListLoading ? (
          <KnowledgeHubSkeleton type="grid" />
        ) : showEmptyState ? (
          <KnowledgeHubEmptyState />
        ) : (
          <>
            <ArticleGrid articles={articles} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => setFilters({ page })}
            />
          </>
        )}
      </div>

      {/* ───────────────────────────────────────────────── */}
      {/* 5. REGULATORY UPDATES PREVIEW                      */}
      {/* ───────────────────────────────────────────────── */}
      <div className="p-7 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-dk)] pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Regulatory Radar</span>
            <h3 className="font-serif-display text-2xl text-[var(--ink)] flex items-center gap-2">
              <Scale className="w-5 h-5 text-[var(--gold)]" /> Key Regulatory Developments
            </h3>
          </div>
          <Link to="/regulations">
            <Button variant="secondary" className="!py-2 !px-4 text-xs font-semibold">
              View Regulation Center →
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-[var(--cream)]/60 border border-[var(--border-dk)] rounded-[var(--r)] space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
              EU Directive
            </span>
            <h4 className="font-serif-display text-base text-[var(--ink)]">Ecodesign for Sustainable Products (ESPR)</h4>
            <p className="text-xs text-[#5a6e5c] leading-relaxed">
              Mandatory digital passports and recycled fiber content quotas enforced across European Union imports.
            </p>
            <Link to="/regulations" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)] hover:text-[var(--gold)] pt-1">
              Read Mandate Details <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-5 bg-[var(--cream)]/60 border border-[var(--border-dk)] rounded-[var(--r)] space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-900">
              Packaging EU
            </span>
            <h4 className="font-serif-display text-base text-[var(--ink)]">Packaging & Packaging Waste Regulation (PPWR)</h4>
            <p className="text-xs text-[#5a6e5c] leading-relaxed">
              Recyclability design targets and mono-material polybag substitutes for garment shipments.
            </p>
            <Link to="/regulations" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)] hover:text-[var(--gold)] pt-1">
              Read Mandate Details <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-5 bg-[var(--cream)]/60 border border-[var(--border-dk)] rounded-[var(--r)] space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-100 text-sky-900">
              ESG Reporting
            </span>
            <h4 className="font-serif-display text-base text-[var(--ink)]">Corporate Sustainability Reporting (CSRD)</h4>
            <p className="text-xs text-[#5a6e5c] leading-relaxed">
              Double materiality assessment and Scope 1-3 greenhouse gas accounting frameworks.
            </p>
            <Link to="/regulations" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)] hover:text-[var(--gold)] pt-1">
              Read Mandate Details <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────── */}
      {/* 6. SUSTAINABILITY FACT / DID YOU KNOW?           */}
      {/* ───────────────────────────────────────────────── */}
      <div className="p-6 bg-emerald-900 text-emerald-50 rounded-[var(--r-lg)] flex flex-col sm:flex-row items-center gap-6 shadow-md border border-emerald-800">
        <div className="p-3 bg-emerald-800 rounded-full shrink-0 text-emerald-300">
          <Lightbulb className="w-8 h-8" />
        </div>
        <div className="space-y-1 text-center sm:text-left">
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">Sustainability Fact</span>
          <h4 className="font-serif-display text-lg text-white">Did You Know?</h4>
          <p className="text-xs text-emerald-100 leading-relaxed">
            Transitioning wet processing operations from conventional reactive dye baths to cold-pad-batch dyeing reduces water consumption by up to 50% and thermal energy demands by 60%.
          </p>
        </div>
      </div>

      {/* ───────────────────────────────────────────────── */}
      {/* 7. PERSONALIZED COMPANY SNAPSHOT (COMPANY ROLE)  */}
      {/* ───────────────────────────────────────────────── */}
      {isCompany && (
        <div className="space-y-6 pt-6 border-t-2 border-[var(--border-dk)]">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Personalized Operations</span>
            <h2 className="font-serif-display text-3xl text-[var(--ink)]">Your Sustainability Snapshot</h2>
            <p className="text-xs text-[#5a6e5c]">Based on your latest facility compliance and product assessment data.</p>
          </div>

          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="!p-5 border-l-4 border-l-[var(--gold)] shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c]">Overall Score</span>
                <div className="p-2 rounded-lg bg-amber-50 text-[var(--gold)]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-serif-display text-3xl text-[var(--ink)]">91%</span>
                <Badge variant="success">High Tier</Badge>
              </div>
              <p className="text-xs text-[#5a6e5c] mt-1">ESPR Readiness Level</p>
            </Card>

            <Card className="!p-5 border-l-4 border-l-blue-500 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c]">Active Regulations</span>
                <div className="p-2 rounded-lg bg-blue-50 text-[var(--info)]">
                  <BarChart3 className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-serif-display text-3xl text-[var(--ink)]">5 Laws</span>
                <Badge variant="info">ESPR / CSRD</Badge>
              </div>
              <p className="text-xs text-[#5a6e5c] mt-1">EU & US export mandates</p>
            </Card>

            <Card className="!p-5 border-l-4 border-l-emerald-500 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c]">Action Plan</span>
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                  <CalendarCheck className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-serif-display text-3xl text-[var(--ink)]">90 Days</span>
                <Badge variant="warning">In Progress</Badge>
              </div>
              <p className="text-xs text-[#5a6e5c] mt-1">Solar PV Audit Pending</p>
            </Card>

            <Card className="!p-5 border-l-4 border-l-purple-500 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c]">Product Carbon</span>
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                  <Leaf className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-serif-display text-3xl text-[var(--ink)]">3.27 kg</span>
                <Badge variant="success">Low Impact</Badge>
              </div>
              <p className="text-xs text-[#5a6e5c] mt-1">CO2e per garment batch</p>
            </Card>
          </div>

          {/* Company Profile Details Card */}
          <Card title="Organization Account Credentials" subtitle="Active business permissions & compliance tier">
            <div className="space-y-3 text-xs text-[#5a6e5c]">
              <div className="flex justify-between py-2 border-b border-[var(--border-dk)]">
                <span>Account Name</span>
                <strong className="text-[var(--ink)]">{user?.fullName}</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--border-dk)]">
                <span>Registered Email</span>
                <strong className="text-[var(--ink)]">{user?.email}</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--border-dk)]">
                <span>Platform Role</span>
                <Badge variant="neutral">{user?.role}</Badge>
              </div>
              {user?.companyName && (
                <div className="flex justify-between py-2 border-b border-[var(--border-dk)]">
                  <span>Organization Name</span>
                  <strong className="text-[var(--ink)]">{user?.companyName}</strong>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* ───────────────────────────────────────────────── */}
      {/* 8. ADMIN PLATFORM ACTIVITY WIDGET (ADMIN ROLE)   */}
      {/* ───────────────────────────────────────────────── */}
      {isAdmin && (
        <div className="p-6 bg-slate-900 text-slate-100 rounded-[var(--r-lg)] space-y-4 shadow-xl border border-slate-800">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--gold-lt)] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--gold)]" /> Platform Governance Console
            </span>
            <Badge variant="warning">ADMIN PRIVILEGES</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <Link to="/admin/contributors" className="p-4 bg-slate-800/80 rounded hover:bg-slate-800 transition-colors space-y-1 block">
              <span className="text-slate-400 font-bold block">Contributor Applications</span>
              <span className="text-lg font-serif-display text-white">Manage Requests →</span>
            </Link>
            <Link to="/admin/insights" className="p-4 bg-slate-800/80 rounded hover:bg-slate-800 transition-colors space-y-1 block">
              <span className="text-slate-400 font-bold block">Insight Moderation Queue</span>
              <span className="text-lg font-serif-display text-white">Review Articles →</span>
            </Link>
            <Link to="/manage-users" className="p-4 bg-slate-800/80 rounded hover:bg-slate-800 transition-colors space-y-1 block">
              <span className="text-slate-400 font-bold block">User Control</span>
              <span className="text-lg font-serif-display text-white">Manage Users →</span>
            </Link>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────── */}
      {/* 9. COMMUNITY & AI ASSISTANT CTAS                  */}
      {/* ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contributor / Admin CTA */}
        {isAdmin ? (
          <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-3 shadow-2xs flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                🛡️ Administrator Access
              </span>
              <h3 className="font-serif-display text-xl text-[var(--ink)]">Manage Articles & Insights</h3>
              <p className="text-xs text-[#5a6e5c] leading-relaxed">
                Create, edit, inspect, and remove educational textile articles published in the Knowledge Hub.
              </p>
            </div>
            <Link to="/manage-articles">
              <Button variant="secondary" className="w-full !py-2.5 text-xs font-semibold">
                Go to Manage Articles →
              </Button>
            </Link>
          </div>
        ) : user?.canContribute ? (
          <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-3 shadow-2xs flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                ✓ Verified Contributor
              </span>
              <h3 className="font-serif-display text-xl text-[var(--ink)]">Manage Your Submissions</h3>
              <p className="text-xs text-[#5a6e5c] leading-relaxed">
                Track your authored sustainability insights, verifiable source references, and publication statuses.
              </p>
            </div>
            <Link to="/insights/my-submissions">
              <Button variant="secondary" className="w-full !py-2.5 text-xs font-semibold">
                Open Contributor Dashboard →
              </Button>
            </Link>
          </div>
        ) : (
          <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-3 shadow-2xs flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                Share Your Expertise
              </span>
              <h3 className="font-serif-display text-xl text-[var(--ink)]">Become a Verified Contributor</h3>
              <p className="text-xs text-[#5a6e5c] leading-relaxed">
                Are you a textile sustainability practitioner or auditor? Submit research and compliance guides to EasiTex Insights.
              </p>
            </div>
            <Link to="/contributor/apply">
              <Button variant="primary" className="w-full !py-2.5 text-xs font-semibold">
                Apply for Contributor Status →
              </Button>
            </Link>
          </div>
        )}

        {/* AI Assistant CTA */}
        <div className="p-6 bg-[var(--ink)] text-[var(--parchment)] rounded-[var(--r-lg)] space-y-3 shadow-md flex flex-col justify-between border border-white/10">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--gold-lt)] flex items-center gap-1">
              <Bot className="w-3.5 h-3.5 text-[var(--gold)]" /> Instant Guidance
            </span>
            <h3 className="font-serif-display text-xl text-[var(--parchment)]">Need an Answer? Ask EasiTex AI</h3>
            <p className="text-xs text-[var(--sage-lt)] leading-relaxed">
              Explore regulations, check LCA calculation formulas, or query knowledge base articles using voice or text.
            </p>
          </div>
          <Link to="/ai-assistant">
            <Button variant="ghost" className="w-full !py-2.5 text-xs font-bold !bg-[var(--gold)] !text-[var(--ink)] hover:!bg-[var(--gold-lt)]">
              Ask AI Assistant →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
