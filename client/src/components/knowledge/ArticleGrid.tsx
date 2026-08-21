import React from "react";
import { ArticleCard } from "./ArticleCard";
import type { KnowledgeArticle } from "../../services/knowledgeService";

interface ArticleGridProps {
  articles: KnowledgeArticle[];
}

export const ArticleGrid: React.FC<ArticleGridProps> = ({ articles }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {articles.map((article) => (
        <div key={article._id} className="h-full">
          <ArticleCard article={article} />
        </div>
      ))}
    </div>
  );
};
