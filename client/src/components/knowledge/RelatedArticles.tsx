import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Badge } from "../ui/Badge";
import type { KnowledgeArticle } from "../../services/knowledgeService";

interface RelatedArticlesProps {
  articles: Omit<KnowledgeArticle, "content">[];
  isLoading: boolean;
}

export const RelatedArticles: React.FC<RelatedArticlesProps> = ({ articles, isLoading }) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <h4 className="font-serif-display text-lg text-[var(--ink)] mb-4">Related Resources</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 animate-pulse space-y-3">
              <div className="h-4 w-20 bg-gray-200 rounded" />
              <div className="h-6 w-3/4 bg-gray-200 rounded" />
              <div className="h-3 w-full bg-gray-200 rounded" />
              <div className="h-3 w-5/6 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (articles.length === 0) return null;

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
    <div className="mt-12 pt-8 border-t border-[rgba(28,43,30,0.08)]">
      <h4 className="font-serif-display text-lg text-[var(--ink)] mb-6">Related Resources</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {articles.map((article) => {
          const displayCategory = article.category.replace(/_/g, " ");
          const displayType = article.contentType.replace(/_/g, " ");

          return (
            <div
              key={article._id}
              className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 flex flex-col justify-between hover:shadow-md transition-shadow duration-200"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={getTypeVariant(article.contentType)}>
                    {displayType}
                  </Badge>
                  <span className="text-[9px] font-bold tracking-widest uppercase text-[var(--sage)]">
                    {displayCategory}
                  </span>
                </div>

                <h5 className="font-serif-display text-base text-[var(--ink)] hover:text-[var(--gold)] transition-colors duration-150 line-clamp-1">
                  <Link to={`/knowledge-hub/articles/${article.slug}`}>
                    {article.title}
                  </Link>
                </h5>

                <p className="text-xs text-[#5a6e5c] leading-relaxed line-clamp-2">
                  {article.summary}
                </p>
              </div>

              <div className="flex items-center justify-end gap-1 mt-4 pt-3 border-t border-[rgba(28,43,30,0.04)]">
                <Link
                  to={`/knowledge-hub/articles/${article.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink)] hover:text-[var(--gold)] transition-colors duration-150 group"
                >
                  Read
                  <ArrowRight className="w-3 h-3 transform group-hover:translate-x-0.5 transition-transform duration-150" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
