import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { insightSubmissionService, type SourceItem } from "../services/insightSubmissionService";
import { contributorService } from "../services/contributorService";
import { useAuthStore } from "../context/useAuthStore";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { SectionHeader, Spinner } from "../components/ui/CommonUI";
import { Plus, Trash2, ArrowLeft, Info, BookOpen, CheckCircle2, ShieldAlert } from "lucide-react";

const CONTENT_TYPES = [
  { value: "EDUCATIONAL_ARTICLE", label: "Educational Article" },
  { value: "STEP_BY_STEP_GUIDE", label: "Step-by-Step Guide" },
  { value: "FAQ", label: "FAQ" },
  { value: "CASE_STUDY", label: "Case Study" },
  { value: "CHECKLIST", label: "Checklist" },
  { value: "GLOSSARY", label: "Glossary" },
];

const KNOWLEDGE_CATEGORIES = [
  { value: "SUSTAINABILITY", label: "Sustainability" },
  { value: "ESG", label: "ESG" },
  { value: "COMPLIANCE", label: "Compliance" },
  { value: "REGULATIONS", label: "Regulations" },
  { value: "LCA", label: "Life Cycle Assessment (LCA)" },
  { value: "DIGITAL_PRODUCT_PASSPORT", label: "Digital Product Passport" },
  { value: "TEXTILE_CERTIFICATIONS", label: "Textile Certifications" },
  { value: "CIRCULAR_ECONOMY", label: "Circular Economy" },
  { value: "SUPPLY_CHAIN", label: "Supply Chain" },
  { value: "GENERAL", label: "General" },
];

const SOURCE_TYPES = [
  { value: "OFFICIAL_REGULATION", label: "Official Regulation / Law" },
  { value: "GOVERNMENT_PUBLICATION", label: "Government Publication" },
  { value: "STANDARDS_ORGANIZATION", label: "Standards Organization (ISO / CEN)" },
  { value: "CERTIFICATION_BODY", label: "Certification Body (GOTS / OEKO-TEX)" },
  { value: "ACADEMIC_RESEARCH", label: "Academic / Peer-Reviewed Research" },
  { value: "INDUSTRY_ORGANIZATION", label: "Industry Organization Report" },
  { value: "OTHER_VERIFIABLE_SOURCE", label: "Other Verifiable Source" },
];

export const InsightSubmissionForm: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isAdmin = user?.role === "ADMIN";

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [canContribute, setCanContribute] = useState<boolean | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [contentType, setContentType] = useState("EDUCATIONAL_ARTICLE");
  const [category, setCategory] = useState("COMPLIANCE");
  const [tags, setTags] = useState("");
  const [sources, setSources] = useState<SourceItem[]>([
    { sourceType: "OFFICIAL_REGULATION", name: "", url: "", documentTitle: "", description: "" },
  ]);

  useEffect(() => {
    const checkPermission = async () => {
      try {
        const st = await contributorService.getStatus();
        setCanContribute(st.canPublish || isAdmin);
      } catch {
        setCanContribute(isAdmin ? true : false);
      }
    };
    checkPermission();

    if (id) {
      setLoading(true);
      insightSubmissionService
        .getSubmissionById(id)
        .then((data) => {
          setTitle(data.title);
          setSummary(data.summary);
          setContent(data.content);
          setContentType(data.contentType);
          setCategory(data.category);
          setTags((data.tags || []).join(", "));
          if (data.sources && data.sources.length > 0) {
            setSources(data.sources);
          }
        })
        .catch((err) => {
          console.error("Error fetching submission:", err);
          setError("Could not load submission details.");
        })
        .finally(() => setLoading(false));
    }
  }, [id, isAdmin]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 15000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleAddSource = () => {
    setSources([
      ...sources,
      { sourceType: "OFFICIAL_REGULATION", name: "", url: "", documentTitle: "", description: "" },
    ]);
  };

  const handleRemoveSource = (index: number) => {
    if (sources.length <= 1) return;
    setSources(sources.filter((_, i) => i !== index));
  };

  const handleSourceChange = (index: number, field: keyof SourceItem, value: string) => {
    const next = [...sources];
    next[index] = { ...next[index], [field]: value };
    setSources(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !content.trim()) {
      setError("Title, summary, and content are required.");
      return;
    }

    // Validate sources
    const validSources = sources.filter((s) => s.name.trim() && s.url.trim());
    if (validSources.length === 0) {
      setError("At least one verifiable source reference (Source Name + Valid URL) is required.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      title: title.trim(),
      summary: summary.trim(),
      content: content.trim(),
      contentType: contentType as any,
      category: category as any,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      sources: validSources,
    };

    try {
      if (id) {
        await insightSubmissionService.updateSubmission(id, payload);
      } else {
        await insightSubmissionService.createSubmission(payload);
      }
      setSubmittedSuccess(true);
      setTimeout(() => {
        if (isAdmin) {
          navigate("/manage-articles");
        } else {
          navigate("/insights/my-submissions");
        }
      }, 2000);
    } catch (err: any) {
      console.error("Submission error:", err);
      const serverErrors = err.response?.data?.errors;
      if (Array.isArray(serverErrors) && serverErrors.length > 0) {
        const details = serverErrors.map((e: any) => e.message || `${e.field || "Field"}: Invalid value`).join(" • ");
        setError(`Validation Failed: ${details}`);
      } else {
        setError(err.response?.data?.message || err.message || "Failed to submit Insight. Check your permissions and source references.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Spinner size={32} />
      </div>
    );
  }

  if (canContribute === false) {
    return (
      <div className="max-w-2xl mx-auto py-8 space-y-4">
        <Card className="p-8 border-amber-200 bg-amber-50/40 text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-amber-700 mx-auto" />
          <h3 className="font-serif-display text-xl text-[var(--ink)]">Contributor Credibility Verification Required</h3>
          <p className="text-xs text-[#5a6e5c] max-w-md mx-auto">
            To maintain technical accuracy, publishing EasiTex Insights requires verified contributor status. Please submit your professional background for verification.
          </p>
          <div className="pt-2">
            <Link to="/contributor/request">
              <Button variant="primary" className="text-xs bg-[var(--gold)] text-[var(--ink)]">
                Apply for Contributor Access
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 animate-in fade-in duration-200 p-1 sm:p-4">
      <div className="flex items-center gap-2">
        <Link
          to={isAdmin ? "/manage-articles" : "/insights/my-submissions"}
          className="text-[#5a6e5c] hover:text-[var(--ink)] text-xs flex items-center gap-1 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> {isAdmin ? "Back to Manage Articles" : "Back to My Contributions"}
        </Link>
      </div>

      <SectionHeader
        kicker="Educational Publishing"
        title={id ? (isAdmin ? "Edit Article" : "Edit Insight Submission") : (isAdmin ? "Create & Publish Article" : "Create EasiTex Insight")}
        description="Author technical sustainability guides, compliance checklists, and verified regulatory summaries."
      />

      {submittedSuccess && (
        <Card className="p-6 border-emerald-200 bg-emerald-50 text-center space-y-3 animate-in fade-in duration-150">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h3 className="font-serif-display text-xl text-emerald-950">
            {isAdmin ? "Educational Article Published!" : "Insight Submitted for Review!"}
          </h3>
          <p className="text-xs text-emerald-800">
            {isAdmin ? (
              <>Your article has been <strong>PUBLISHED</strong> and indexed into the Knowledge Hub and AI Vector Database.</>
            ) : (
              <>Your submission status is now <strong>PENDING REVIEW</strong>. The governance team will verify the referenced sources before publishing.</>
            )}
          </p>
        </Card>
      )}

      {/* Source Verification Guidance Banner */}
      <Card className="p-4 bg-[var(--cream)] border border-[var(--border-dk)] flex items-start gap-3">
        <Info className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs">
          <span className="font-semibold text-[var(--ink)]">Why Verifiable Sources are Required</span>
          <p className="text-[#5a6e5c] leading-relaxed">
            Sources help EasiTex verify the accuracy and credibility of submitted sustainability information. Published educational insights may also be indexed into the EasiTex AI vector database to answer user compliance questions. Verification occurs through our administrative review process.
          </p>
        </div>
      </Card>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-[var(--r)] font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 space-y-4">
          <h3 className="font-serif-display text-base text-[var(--ink)] border-b border-[var(--border-dk)] pb-2">
            Article Overview & Metadata
          </h3>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)] block">Insight Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. ESPR Ecodesign Requirements for Textile Recycled Fiber Content"
              className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--ink)] block">Content Format *</label>
              <select
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
                className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
              >
                {CONTENT_TYPES.map((ct) => (
                  <option key={ct.value} value={ct.value}>
                    {ct.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--ink)] block">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
              >
                {KNOWLEDGE_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)] block">Executive Summary *</label>
            <textarea
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Provide a concise 2-3 sentence overview summarizing key takeaways."
              className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)] block">Tags (Comma separated)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. ESPR, Digital Product Passport, Eco-design"
              className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
            />
          </div>
        </Card>

        {/* Rich Body Content */}
        <Card className="p-6 space-y-4">
          <h3 className="font-serif-display text-base text-[var(--ink)] border-b border-[var(--border-dk)] pb-2">
            Detailed Content & Analysis *
          </h3>
          <textarea
            rows={12}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write full technical content, compliance steps, methodology, or analysis here..."
            className="w-full p-3 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs font-sans-ui leading-relaxed text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
          />
        </Card>

        {/* Prominent Verifiable Source References Section */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--gold)]" />
              <h3 className="font-serif-display text-base text-[var(--ink)]">Verifiable Source References *</h3>
            </div>
            <Button type="button" size="sm" variant="secondary" onClick={handleAddSource} icon={<Plus className="w-3.5 h-3.5" />}>
              Add Source
            </Button>
          </div>

          <div className="space-y-4">
            {sources.map((src, index) => (
              <div key={index} className="p-4 bg-[var(--cream)] border border-[var(--border-dk)] rounded-[var(--r)] space-y-3 relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">Source #{index + 1}</span>
                  {sources.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSource(index)}
                      className="text-rose-600 hover:text-rose-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[var(--ink)] block mb-1">Source Name / Publisher *</label>
                    <input
                      type="text"
                      required
                      value={src.name}
                      onChange={(e) => handleSourceChange(index, "name", e.target.value)}
                      placeholder="e.g. European Commission EUR-Lex"
                      className="w-full p-2 bg-white border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[var(--ink)] block mb-1">Source Type *</label>
                    <select
                      value={src.sourceType}
                      onChange={(e) => handleSourceChange(index, "sourceType", e.target.value)}
                      className="w-full p-2 bg-white border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                    >
                      {SOURCE_TYPES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[var(--ink)] block mb-1">Source URL *</label>
                    <input
                      type="url"
                      required
                      value={src.url}
                      onChange={(e) => handleSourceChange(index, "url", e.target.value)}
                      placeholder="https://eur-lex.europa.eu/legal-content/..."
                      className="w-full p-2 bg-white border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[var(--ink)] block mb-1">Document Title (Optional)</label>
                    <input
                      type="text"
                      value={src.documentTitle || ""}
                      onChange={(e) => handleSourceChange(index, "documentTitle", e.target.value)}
                      placeholder="e.g. Directive 2024/1781 Section 4"
                      className="w-full p-2 bg-white border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link to={isAdmin ? "/manage-articles" : "/insights/my-submissions"}>
            <Button type="button" variant="secondary" className="text-xs">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            variant="primary"
            disabled={submitting}
            isLoading={submitting}
            className="text-xs bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)] font-semibold"
          >
            {isAdmin
              ? id
                ? "Update & Publish Article"
                : "Publish Article"
              : id
              ? "Update & Submit for Review"
              : "Submit Insight for Review"}
          </Button>
        </div>
      </form>
    </div>
  );
};
