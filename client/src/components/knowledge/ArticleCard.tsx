import React from "react";
import { Link } from "react-router-dom";
import { Clock, ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "../ui/Badge";
import type { KnowledgeArticle } from "../../services/knowledgeService";

interface ArticleCardProps {
  article: KnowledgeArticle;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
  const displayCategory = article.category.replace(/_/g, " ");
  const displayType = article.contentType.replace(/_/g, " ");

  const getTypeVariant = (type: string) => {
    switch (type) {
      case "GUIDE": return "info";
      case "FAQ": return "success";
      case "CHECKLIST": return "warning";
      case "CASE_STUDY": return "neutral";
      default: return "neutral";
    }
  };

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full">
      {/* Visual Cover/Fallback */}
      <div className="relative bg-[var(--ink)] aspect-video flex items-center justify-center overflow-hidden border-b border-[var(--border-dk)]">
        {article.coverImage ? (
          <img
            src={article.coverImage}
            alt={article.title}
            className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--ink)] to-[var(--ink-mid)] opacity-95" />
            <div className="absolute inset-0 opacity-10 pointer-events-none flex items-center justify-center">
              <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" stroke="var(--gold)" fill="none">
                <path d="M0,50 Q25,30 50,50 T100,50" strokeWidth="0.5" />
              </svg>
            </div>
            <BookOpen className="w-8 h-8 text-[rgba(201,168,76,0.4)] relative z-10" />
          </>
        )}
        
        {/* Floating Tag Category */}
        <span className="absolute bottom-3 right-3 bg-[var(--cream)] text-[var(--ink)] text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-[var(--r-sm)] border border-[var(--border-dk)] shadow-xs relative z-10">
          {displayCategory}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Badge variant={getTypeVariant(article.contentType)}>
              {displayType}
            </Badge>
            <div className="flex items-center gap-1 text-[#5a6e5c]">
              <Clock className="w-3 h-3" />
              <span className="text-[10px] font-medium">{article.readingTime} min</span>
            </div>
          </div>

          <h3 className="font-serif-display text-base md:text-lg text-[var(--ink)] leading-snug line-clamp-2 hover:text-[var(--gold)] transition-colors duration-150">
            <Link to={`/knowledge-hub/articles/${article.slug}`}>
              {article.title}
            </Link>
          </h3>

          <p className="text-xs text-[#5a6e5c] leading-relaxed line-clamp-3">
            {article.summary}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 mt-5 pt-3 border-t border-[rgba(28,43,30,0.06)]">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <span className="text-[10px] text-[#5a6e5c] truncate">
              {article.authorId?.fullName || "EasiTex"}
            </span>
            {article.authorId?.canContribute && (
              <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full shrink-0">
                ✓ Contributor
              </span>
            )}
          </div>

          <Link
            to={`/knowledge-hub/articles/${article.slug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink)] hover:text-[var(--gold)] transition-colors duration-150 group"
          >
            Read
            <ArrowRight className="w-3 h-3 transform group-hover:translate-x-0.5 transition-transform duration-150" />
          </Link>
        </div>
      </div>
    </div>
  );
};
