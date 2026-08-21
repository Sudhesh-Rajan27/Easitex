import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { marketingService, type LegalPage } from "../services/marketingService";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Spinner } from "../components/ui/CommonUI";
import { ShieldCheck, ArrowLeft, FileText, Lock } from "lucide-react";

export const PublicLegalPage: React.FC<{ type?: "privacy" | "terms" }> = ({ type }) => {
  const params = useParams<{ page?: string }>();
  const pageKey = type || params.page || "privacy";

  const [data, setData] = useState<LegalPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    marketingService
      .getPublicLegalPage(pageKey)
      .then((res) => setData(res))
      .catch((err) => {
        console.error(`Failed to load legal page (${pageKey}):`, err);
        setError("Legal document is currently unavailable.");
      })
      .finally(() => setLoading(false));
  }, [pageKey]);

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] font-sans-ui">
      {/* Simple Public Navigation Header */}
      <header className="h-16 bg-[var(--ink)] text-[var(--parchment)] px-4 sm:px-8 flex items-center justify-between border-b border-[var(--border)]">
        <Link to="/" className="font-serif-display text-xl text-[var(--parchment)] tracking-tight">
          Easi<span className="text-[var(--gold)]">Tex</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/" className="text-xs text-[var(--sage-lt)] hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
          <Link to="/login">
            <Button variant="primary" className="!py-1.5 !px-3 text-xs bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)]">
              Sign In
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto py-12 px-4 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white rounded-full border border-[var(--border-dk)] shadow-xs">
              {pageKey === "privacy" ? (
                <Lock className="w-6 h-6 text-[var(--gold)]" />
              ) : (
                <FileText className="w-6 h-6 text-[var(--sage)]" />
              )}
            </div>
            <div>
              <h1 className="font-serif-display text-2xl sm:text-3xl text-[var(--ink)]">
                {pageKey === "privacy" ? "Privacy Policy" : "Terms of Service"}
              </h1>
              {data?.lastUpdated && (
                <p className="text-xs text-[#5a6e5c] mt-0.5">
                  Last Updated: {new Date(data.lastUpdated).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>

          <div className="hidden sm:flex gap-2">
            <Link to="/privacy">
              <Button
                variant={pageKey === "privacy" ? "primary" : "secondary"}
                className="!py-1.5 !px-3 text-xs"
              >
                Privacy Policy
              </Button>
            </Link>
            <Link to="/terms">
              <Button
                variant={pageKey === "terms" ? "primary" : "secondary"}
                className="!py-1.5 !px-3 text-xs"
              >
                Terms of Service
              </Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <Spinner size={32} />
          </div>
        ) : error ? (
          <Card className="p-8 text-center text-rose-800 bg-rose-50 border-rose-200">
            <p className="text-sm font-semibold">{error}</p>
          </Card>
        ) : (
          <Card className="p-8 bg-white border border-[var(--border-dk)] shadow-sm space-y-6 leading-relaxed text-sm text-[var(--ink)]">
            <div className="prose max-w-none text-xs sm:text-sm text-[#3c4a3e] space-y-4 whitespace-pre-wrap">
              {data?.content}
            </div>

            <div className="pt-6 border-t border-[var(--border-dk)] flex items-center justify-between text-xs text-[#5a6e5c]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Verifiable Governance & Compliance
              </span>
              <Link to="/contact" className="text-[var(--ink)] hover:text-[var(--gold)] font-semibold underline">
                Have legal or data privacy questions? Contact Us
              </Link>
            </div>
          </Card>
        )}
      </main>

      <footer className="py-6 text-center text-xs text-[#5a6e5c] border-t border-[var(--border-dk)] bg-white mt-12">
        <p>© {new Date().getFullYear()} EasiTex. All rights reserved.</p>
      </footer>
    </div>
  );
};
