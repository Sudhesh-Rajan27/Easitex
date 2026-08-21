import React from "react";
import { Link } from "react-router-dom";
import { Clock, ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "../ui/Badge";
import type { KnowledgeArticle } from "../../services/knowledgeService";

interface FeaturedArticleProps {
  article: KnowledgeArticle;
}

export const FeaturedArticle: React.FC<FeaturedArticleProps> = ({ article }) => {
  const displayCategory = article.category.replace(/_/g, " ");
  const displayType = article.contentType.replace(/_/g, " ");

  // Custom visual badge classes based on content type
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
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-xs hover:shadow-md transition-shadow duration-300 mb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Cover image or visual placeholder */}
        <div className="lg:col-span-5 relative bg-[var(--ink)] min-h-[220px] lg:min-h-[340px] flex items-center justify-center overflow-hidden">
          {article.coverImage ? (
            <img
              src={article.coverImage}
              alt={article.title}
              className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-500 hover:scale-105"
            />
          ) : (
            <>
              {/* Premium abstract SVG pattern fallback for sustainability hub */}
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--ink)] via-[var(--ink-mid)] to-[#243627] opacity-90" />
              <div className="absolute inset-0 opacity-15 pointer-events-none flex items-center justify-center">
                <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" stroke="var(--gold)" fill="none">
                  <path d="M0,50 Q25,30 50,50 T100,50" strokeWidth="0.5" />
                  <path d="M0,60 Q25,40 50,60 T100,60" strokeWidth="0.5" />
                  <path d="M0,40 Q25,20 50,40 T100,40" strokeWidth="0.5" />
                </svg>
              </div>
              <div className="relative z-10 flex flex-col items-center gap-3 text-[var(--parchment)]">
                <BookOpen className="w-12 h-12 text-[var(--gold)]" />
                <span className="text-[10px] tracking-widest font-bold uppercase text-[rgba(201,168,76,0.8)]">
                  EasiTex Knowledge
                </span>
              </div>
            </>
          )}

          {/* Floated category badge */}
          <div className="absolute top-4 left-4 z-20">
            <span className="bg-[var(--gold)] text-[var(--ink)] text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-[var(--r)] shadow-sm">
              Featured Resource
            </span>
          </div>
        </div>

        {/* Content details */}
        <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant={getTypeVariant(article.contentType)}>
                {displayType}
              </Badge>
              <span className="text-[10px] font-bold tracking-widest uppercase text-[var(--sage)]">
                {displayCategory}
              </span>
            </div>

            <h2 className="font-serif-display text-2xl md:text-3xl text-[var(--ink)] leading-tight hover:text-[var(--gold)] transition-colors duration-150">
              <Link to={`/knowledge-hub/articles/${article.slug}`}>
                {article.title}
              </Link>
            </h2>

            <p className="text-sm text-[#5a6e5c] leading-relaxed line-clamp-3 md:line-clamp-4">
              {article.summary}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 mt-6 pt-4 border-t border-[rgba(28,43,30,0.06)]">
            <div className="flex items-center gap-3">
              {article.authorId?.profileImage && (
                <img
                  src={article.authorId.profileImage}
                  alt={article.authorId.fullName}
                  className="w-8 h-8 rounded-full object-cover border border-[var(--border-dk)]"
                />
              )}
              <div>
                <span className="text-xs font-semibold text-[var(--ink)] block">
                  {article.authorId?.fullName || "EasiTex Expert"}
                </span>
                {article.publishedAt && (
                  <span className="text-[10px] text-[#5a6e5c]">
                    Published {new Date(article.publishedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-[#5a6e5c]">
                <Clock className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">{article.readingTime} min read</span>
              </div>

              <Link
                to={`/knowledge-hub/articles/${article.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink)] hover:text-[var(--gold)] transition-colors duration-150 group"
              >
                View Article
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform duration-150" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
