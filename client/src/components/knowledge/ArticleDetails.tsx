import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Calendar, MessageSquare, BookOpen, User } from "lucide-react";
import { Badge } from "../ui/Badge";
import { MarkdownRenderer } from "../ui/MarkdownRenderer";
import { RelatedArticles } from "./RelatedArticles";
import { useKnowledgeStore } from "../../context/useKnowledgeStore";

interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

export const ArticleDetails: React.FC = () => {
  const {
    activeArticle,
    relatedArticles,
    isDetailLoading,
    isRelatedLoading,
    fetchRelatedArticles,
  } = useKnowledgeStore();

  const navigate = useNavigate();

  // Fetch related articles once active article is available
  useEffect(() => {
    if (activeArticle?._id) {
      fetchRelatedArticles(activeArticle._id);
    }
  }, [activeArticle?._id, fetchRelatedArticles]);

  if (isDetailLoading || !activeArticle) {
    return (
      <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 md:p-8 animate-pulse space-y-6 max-w-5xl mx-auto">
        <div className="space-y-3">
          <div className="h-4 w-24 bg-gray-200 rounded" />
          <div className="h-8 w-2/3 bg-gray-200 rounded" />
          <div className="h-4 w-full bg-gray-200 rounded" />
        </div>
        <div className="h-48 w-full bg-gray-200 rounded" />
        <div className="space-y-2">
          <div className="h-3 w-full bg-gray-200 rounded" />
          <div className="h-3 w-full bg-gray-200 rounded" />
          <div className="h-3 w-5/6 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  // Derive Table of Contents from content
  const headings: HeadingItem[] = [];
  const lines = activeArticle.content.split("\n");
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ") || trimmed.startsWith("### ")) {
      const isSub = trimmed.startsWith("### ");
      const text = trimmed.replace(isSub ? "### " : "## ", "").trim();
      const id = `heading-${index}`;
      headings.push({
        id,
        text,
        level: isSub ? 3 : 2,
      });
    }
  });

  const displayCategory = activeArticle.category.replace(/_/g, " ");
  const displayType = activeArticle.contentType.replace(/_/g, " ");

  const getTypeVariant = (type: string) => {
    switch (type) {
      case "GUIDE": return "info";
      case "FAQ": return "success";
      case "CHECKLIST": return "warning";
      case "CASE_STUDY": return "neutral";
      default: return "neutral";
    }
  };

  // Navigates to AI Assistant passing the contextual question
  const handleAskAI = () => {
    navigate("/ai-assistant", {
      state: {
        initialMessage: `Explain the key concepts of "${activeArticle.title}" in simpler terms and how it relates to sustainability compliance.`,
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto pt-2">
      <article className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-2xs mb-8">
        {/* Cover Image or visual banner */}
        {activeArticle.coverImage ? (
          <div className="w-full h-[240px] sm:h-[360px] relative overflow-hidden">
            <img
              src={activeArticle.coverImage}
              alt={activeArticle.title}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-full h-[120px] bg-gradient-to-r from-[var(--ink)] to-[var(--ink-mid)] relative overflow-hidden flex items-center p-6 border-b border-[var(--border-dk)]">
            <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-12 translate-y-6">
              <BookOpen className="w-64 h-64 text-[var(--gold)]" />
            </div>
          </div>
        )}

        <div className="p-6 sm:p-8">
          {/* Article Header */}
          <header className="mb-6 pb-6 border-b border-[rgba(28,43,30,0.08)]">
            <div className="flex items-center gap-3 flex-wrap mb-4">
              <Badge variant={getTypeVariant(activeArticle.contentType)}>
                {displayType}
              </Badge>
              <span className="text-xs font-bold tracking-widest uppercase text-[var(--sage)]">
                {displayCategory}
              </span>
            </div>

            <h1 className="font-serif-display text-2xl sm:text-3xl lg:text-4xl text-[var(--ink)] tracking-tight leading-tight mb-4">
              {activeArticle.title}
            </h1>

            <p className="text-sm sm:text-base text-[#4a5c4c] font-medium leading-relaxed italic border-l-2 border-[var(--gold)] pl-4 my-4">
              {activeArticle.summary}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-xs text-[#5a6e5c]">
              <div className="flex items-center gap-2">
                {activeArticle.authorId?.profileImage ? (
                  <img
                    src={activeArticle.authorId.profileImage}
                    alt={activeArticle.authorId.fullName}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4 text-[#5a6e5c]" />
                )}
                <span className="font-semibold text-[var(--ink)]">
                  {activeArticle.authorId?.fullName || "EasiTex Team"}
                </span>
                {activeArticle.authorId?.canContribute && (
                  <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    <span>✓ Verified Contributor</span>
                  </span>
                )}
              </div>

              {activeArticle.publishedAt && (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(activeArticle.publishedAt).toLocaleDateString()}</span>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{activeArticle.readingTime} min read</span>
              </div>
            </div>
          </header>

          {/* Reading Layout Split: Main content + Optional Table of Contents */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Table of Contents - Left/Side pane on large viewports */}
            {headings.length > 1 && (
              <aside className="lg:col-span-3 order-last lg:order-first">
                <div className="bg-[var(--cream)] border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 sticky top-6">
                  <h4 className="font-serif-display text-sm font-bold text-[var(--ink)] mb-4 pb-2 border-b border-[rgba(28,43,30,0.08)]">
                    Table of Contents
                  </h4>
                  <nav className="space-y-2">
                    {headings.map((h, idx) => (
                      <a
                        key={idx}
                        href={`#${h.id}`}
                        className={`block text-xs text-[#5a6e5c] hover:text-[var(--ink)] transition-colors duration-150 leading-relaxed ${
                          h.level === 3 ? "pl-3 text-[11px]" : "font-medium"
                        }`}
                      >
                        {h.text}
                      </a>
                    ))}
                  </nav>
                </div>
              </aside>
            )}

            {/* Main Article Content Panel */}
            <div className={`${headings.length > 1 ? "lg:col-span-9" : "lg:col-span-12"} space-y-6 max-w-3xl`}>
              {/* Assign simple auto-generated IDs to headings dynamically inside elements so TOC anchors work */}
              <div className="markdown-body">
                {/* To allow TOC hash navigation, we inject headings dynamically or let the renderer map them */}
                <MarkdownRenderer content={activeArticle.content} />
              </div>

            {/* Tags Section */}
              {activeArticle.tags && activeArticle.tags.length > 0 && (
                <div className="pt-6 border-t border-[rgba(28,43,30,0.06)]">
                  <span className="text-xs font-semibold text-[#5a6e5c] block mb-2">Tags:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeArticle.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="bg-[rgba(28,43,30,0.04)] text-[var(--ink)] text-[10px] font-bold px-2 py-0.5 rounded-[var(--r-sm)] border border-[rgba(28,43,30,0.04)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Verifiable Sources Section */}
              {activeArticle.sources && activeArticle.sources.length > 0 && (
                <div className="pt-6 border-t border-[rgba(28,43,30,0.08)] space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]">Verifiable Sources</span>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-full font-semibold">
                      ✓ Peer Reviewed & Admin Verified
                    </span>
                  </div>
                  <div className="space-y-2">
                    {activeArticle.sources.map((src, idx) => (
                      <div key={idx} className="p-3 bg-[var(--cream)]/40 border border-[var(--border-dk)] rounded text-xs space-y-1">
                        <div className="flex items-center justify-between font-bold text-[var(--ink)]">
                          <span>{src.name}</span>
                          <span className="text-[9px] uppercase tracking-wider bg-white px-2 py-0.5 border border-[var(--border-dk)] rounded text-[var(--sage)]">
                            {src.sourceType.replace(/_/g, " ")}
                          </span>
                        </div>
                        {src.documentTitle && (
                          <div className="text-[11px] text-[#5a6e5c]">Document: {src.documentTitle}</div>
                        )}
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[var(--gold)] hover:underline inline-flex items-center gap-1 break-all text-[11px]"
                        >
                          <span>{src.url}</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Contextual Ask AI Panel Card */}
      <div className="bg-gradient-to-r from-[rgba(28,43,30,0.95)] to-[#152317] border border-[var(--border)] rounded-[var(--r-lg)] p-6 md:p-8 text-[var(--parchment)] relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute right-0 top-0 opacity-5 pointer-events-none translate-x-12 -translate-y-12">
          <MessageSquare className="w-48 h-48" />
        </div>
        <div className="space-y-2 relative z-10 max-w-xl">
          <h4 className="font-serif-display text-lg sm:text-xl text-[var(--cream)] leading-tight">
            Have questions about this topic?
          </h4>
          <p className="text-xs sm:text-sm text-[#a8c4ab] leading-relaxed">
            Get instant, customized compliance explanations from the EasiTex AI Assistant based on ESPR data, active certifications, and regulation frameworks.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAskAI}
          className="bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-[var(--r)] transition-all duration-150 shadow-sm shrink-0 flex items-center gap-2 cursor-pointer z-10"
        >
          <MessageSquare className="w-4 h-4" />
          Ask AI Assistant
        </button>
      </div>

      {/* Related Resources Panel */}
      <RelatedArticles articles={relatedArticles} isLoading={isRelatedLoading} />
    </div>
  );
};
