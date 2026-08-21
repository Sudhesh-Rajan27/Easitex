import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { SectionHeader, Spinner } from "../components/ui/CommonUI";
import { Search, Plus, Eye, Trash2, CheckCircle2, BookOpen } from "lucide-react";

interface ArticleItem {
  _id: string;
  title: string;
  slug: string;
  category: string;
  contentType: string;
  createdAt: string;
  author?: { fullName: string } | string;
  authorId?: { fullName: string };
}

export const ManageArticlesPage: React.FC = () => {
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const res = await api.get("/knowledge-hub/articles");
      setArticles(res.data.data || res.data || []);
    } catch (err) {
      console.error("Error fetching articles:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  const confirmDeleteArticle = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/knowledge-hub/admin/articles/${deleteTarget.id}`);
      setMessage(`Article "${deleteTarget.title}" deleted successfully.`);
      setArticles((prev) => prev.filter((art) => art._id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      console.error("Error deleting article:", err);
      const errMsg = err.response?.data?.message || err.message || "Failed to delete article.";
      setMessage(`Error: ${errMsg}`);
      setDeleteTarget(null);
    }
  };

  const filteredArticles = articles.filter(
    (a) =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      (a.category && a.category.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 py-6 animate-in fade-in duration-200 p-1 sm:p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <SectionHeader
          kicker="Content Administration"
          title="Manage Educational Articles & Insights"
          description="Create, edit, inspect, and remove educational textile articles and technical guidelines published in the Knowledge Hub."
        />
        <Link to="/insights/contribute">
          <Button variant="primary" className="text-xs bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)] font-semibold" icon={<Plus className="w-4 h-4" />}>
            Create New Article
          </Button>
        </Link>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-[var(--r-lg)] flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-emerald-700 hover:text-emerald-950 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-[var(--r-lg)] border border-[var(--border-dk)] shadow-2xs">
        <div className="flex-1 flex items-center gap-2 bg-[var(--cream)] px-3 py-1.5 rounded border border-[var(--border-dk)]">
          <Search className="w-4 h-4 text-[#8a9e8c]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles by title or category..."
            className="flex-1 bg-transparent text-xs text-[var(--ink)] focus:outline-none placeholder:text-[#8a9e8c]"
          />
        </div>
        <div className="shrink-0 flex items-center text-xs font-semibold text-[var(--ink)] px-2">
          Total Articles: {articles.length}
        </div>
      </div>

      {/* Articles Table */}
      <Card className="p-0 overflow-hidden border border-[var(--border-dk)] shadow-2xs">
        {loading ? (
          <div className="p-12 text-center">
            <Spinner size={24} />
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#5a6e5c]">
            <BookOpen className="w-8 h-8 text-[#8a9e8c] mx-auto mb-2" />
            <p>No educational articles found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-dk)] text-[10px] uppercase font-bold tracking-wider text-[#5a6e5c] bg-[var(--cream)]/60">
                  <th className="p-3.5">Article Title</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Author</th>
                  <th className="p-3.5">Published Date</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-dk)] bg-white">
                {filteredArticles.map((art) => {
                  const authorName =
                    art.authorId?.fullName ||
                    (typeof art.author === "object" ? art.author?.fullName : art.author) ||
                    "EasiTex Editorial Board";

                  return (
                    <tr key={art._id} className="hover:bg-[var(--cream)]/20 transition-colors">
                      <td className="p-3.5">
                        <p className="font-semibold text-[var(--ink)] text-sm max-w-md truncate">{art.title}</p>
                        <p className="text-[11px] text-[#8a9e8c] font-mono">{art.slug}</p>
                      </td>
                      <td className="p-3.5">
                        <span className="bg-[var(--cream)] px-2 py-0.5 rounded text-[10px] font-semibold border border-[var(--border-dk)] text-[var(--ink)]">
                          {art.category || art.contentType || "General"}
                        </span>
                      </td>
                      <td className="p-3.5 font-semibold text-[#5a6e5c]">
                        {authorName}
                      </td>
                      <td className="p-3.5 text-[#8a9e8c]">
                        {new Date(art.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                    <td className="p-3.5 text-right whitespace-nowrap space-x-2">
                      <Link to={`/knowledge-hub/articles/${art.slug}`}>
                        <Button
                          type="button"
                          variant="secondary"
                          className="!py-1 !px-2.5 text-[11px]"
                          icon={<Eye className="w-3.5 h-3.5" />}
                        >
                          View
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setDeleteTarget({ id: art._id, title: art.title })}
                        className="!py-1 !px-2.5 text-rose-700 border-rose-200 hover:bg-rose-50 text-[11px]"
                        icon={<Trash2 className="w-3.5 h-3.5" />}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Custom Delete Article Confirmation Overlay Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <Card className="max-w-md w-full p-6 bg-white border border-rose-200 shadow-xl space-y-4 animate-in zoom-in-95 duration-150 rounded-[var(--r-lg)]">
            <div className="flex items-center gap-3 border-b border-rose-100 pb-3">
              <div className="p-2 rounded-full bg-rose-100 text-rose-800">
                <Trash2 className="w-5 h-5 text-rose-700" />
              </div>
              <div>
                <h3 className="font-serif-display text-base text-rose-950">
                  Confirm Article Removal
                </h3>
                <p className="text-xs text-rose-700">
                  Content Governance Action
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--ink)] leading-relaxed">
              Are you sure you want to delete article{" "}
              <span className="font-bold text-rose-950">"{deleteTarget.title}"</span>? This will unpublish the article and remove its entry from the vector database.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-dk)]">
              <Button
                type="button"
                variant="secondary"
                className="text-xs"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                className="text-xs bg-rose-700 text-white hover:bg-rose-800 font-semibold"
                onClick={confirmDeleteArticle}
              >
                Delete Article
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
