import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../context/useAuthStore";
import { contributorService } from "../services/contributorService";
import type { ContributorRequest } from "../services/contributorService";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { SectionHeader, Spinner } from "../components/ui/CommonUI";
import { UserCheck, AlertTriangle, FileEdit, Clock, CheckCircle2, Ban, ShieldCheck, HelpCircle } from "lucide-react";

export const ContributorRequestPage: React.FC = () => {
  const { user } = useAuthStore();
  const [request, setRequest] = useState<ContributorRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form states
  const [background, setBackground] = useState("");
  const [organization, setOrganization] = useState("");
  const [expertise, setExpertise] = useState("");
  const [reason, setReason] = useState("");
  const [credentials, setCredentials] = useState("");
  const [credibility, setCredibility] = useState("");

  const fetchStatus = async () => {
    try {
      const data = await contributorService.getMyRequest();
      setRequest(data);
    } catch (err: any) {
      console.error("Error fetching request status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 15000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!background.trim() || !reason.trim() || !credibility.trim() || !expertise.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      professionalBackground: background.trim(),
      organization: organization.trim(),
      areasOfExpertise: expertise.split(",").map((s) => s.trim()).filter(Boolean),
      reasonForContribution: reason.trim(),
      credentials: credentials ? credentials.split(",").map((s) => s.trim()).filter(Boolean) : [],
      sourceOfCredibility: credibility.trim(),
    };

    try {
      await contributorService.submitRequest(payload);
      setSuccess(true);
      await fetchStatus();
    } catch (err: any) {
      console.error("Contributor application submission error:", err);
      const serverErrors = err.response?.data?.errors;
      if (Array.isArray(serverErrors) && serverErrors.length > 0) {
        const details = serverErrors.map((e: any) => e.message || `${e.field || "Field"}: Invalid value`).join(" • ");
        setError(`Application Error: ${details}`);
      } else {
        setError(err.response?.data?.message || err.message || "Failed to submit request. Please try again.");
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

  // 1. If user is SUSPENDED
  if (request?.status === "SUSPENDED") {
    return (
      <div className="max-w-5xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
        <SectionHeader kicker="Contributor Access" title="Become an EasiTex Contributor" description="Share verified sustainability knowledge with the EasiTex professional community." />
        <Card className="p-8 border-amber-300 bg-amber-50/40 text-center space-y-4">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-800">
            <Ban className="w-8 h-8" />
          </div>
          <h3 className="font-serif-display text-2xl text-[var(--ink)]">Contributor Access Suspended</h3>
          <p className="text-sm text-[#5a6e5c] max-w-md mx-auto">
            Your contributor access is currently suspended. You may browse public content normally, but new submission privileges are disabled.
          </p>
          {request.adminNotes && (
            <p className="text-xs bg-white p-3 rounded border border-amber-200 text-amber-900 font-medium italic max-w-md mx-auto">
              Note from Moderation Team: "{request.adminNotes}"
            </p>
          )}
          <div className="pt-2">
            <Link to="/knowledge-hub">
              <Button variant="secondary" className="text-xs">Browse Knowledge Hub</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // 2. If user is APPROVED
  if (user?.canContribute || request?.status === "APPROVED") {
    return (
      <div className="max-w-5xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
        <SectionHeader kicker="Contributor Verification" title="Verified EasiTex Contributor" description="Your professional credibility is verified. Share sustainability insights and lead community discussions." />
        <Card className="p-8 border-emerald-200 bg-emerald-50/30 text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-700">
            <UserCheck className="w-8 h-8" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-full text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>✓ Verified Contributor</span>
          </div>
          <h3 className="font-serif-display text-2xl text-[var(--ink)]">Contributor Privileges Active</h3>
          <p className="text-sm text-[#5a6e5c] max-w-md mx-auto">
            You are approved to contribute educational articles, step-by-step compliance guides, case studies, and lead factual community discussions.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link to="/insights/my-submissions">
              <Button variant="secondary" className="text-xs">Manage My Contributions</Button>
            </Link>
            <Link to="/insights/contribute">
              <Button variant="primary" className="text-xs" icon={<FileEdit className="w-3.5 h-3.5" />}>
                Write an Insight
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // 3. If request is PENDING
  if (request?.status === "PENDING") {
    return (
      <div className="max-w-5xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
        <SectionHeader kicker="Contributor Onboarding" title="Application Under Review" description="Your contributor application has been received and is queued for credibility verification." />
        <Card className="p-8 border-amber-200 bg-amber-50/20 text-center space-y-4">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-700">
            <Clock className="w-8 h-8 animate-pulse" />
          </div>
          <h3 className="font-serif-display text-2xl text-[var(--ink)]">Application Pending Review</h3>
          <p className="text-sm text-[#6a7e6c] max-w-md mx-auto">
            Our governance team is reviewing your professional background and credibility references. Once approved, content contribution tools will automatically unlock.
          </p>
          <div className="pt-2">
            <Link to="/knowledge-hub">
              <Button variant="secondary" className="text-xs">Explore Knowledge Hub</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // 4. Form Submission View
  return (
    <div className="max-w-5xl mx-auto space-y-6 py-6 animate-in fade-in duration-200">
      <SectionHeader kicker="Contributor Verification" title="Become an EasiTex Contributor" description="Share sustainability knowledge, professional insights, and verified resources with the EasiTex community." />

      {/* Workflow Explanation Banner */}
      <Card className="p-5 bg-[var(--cream)] border border-[var(--border-dk)] space-y-3">
        <div className="flex items-center gap-2 text-[var(--ink)] font-semibold text-xs">
          <HelpCircle className="w-4 h-4 text-[var(--gold)]" />
          <span>How EasiTex Verifies & Publishes Contributor Content</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-[11px]">
          <div className="space-y-0.5">
            <span className="font-bold text-[var(--ink)]">1. Submit Bio & Credentials</span>
            <p className="text-[#5a6e5c]">Provide your professional role, organization, and credibility link.</p>
          </div>
          <div className="space-y-0.5">
            <span className="font-bold text-[var(--ink)]">2. Credibility Review</span>
            <p className="text-[#5a6e5c]">EasiTex team verifies auditor & specialist credentials.</p>
          </div>
          <div className="space-y-0.5">
            <span className="font-bold text-[var(--ink)]">3. Submit Content</span>
            <p className="text-[#5a6e5c]">Draft Insights with verifiable source references.</p>
          </div>
          <div className="space-y-0.5">
            <span className="font-bold text-[var(--ink)]">4. Peer Review & Publication</span>
            <p className="text-[#5a6e5c]">Admin reviews sources before public & AI RAG indexing.</p>
          </div>
        </div>
      </Card>

      {request?.status === "REJECTED" && (
        <Card className="p-5 border-rose-200 bg-rose-50/30 flex items-start gap-4">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-rose-950 uppercase tracking-wide">Previous Application Declined</h4>
            <p className="text-xs text-rose-800 leading-relaxed">
              Your previous contributor request was not approved.
            </p>
            {request.adminNotes && (
              <p className="text-xs font-semibold text-rose-950 mt-1 bg-white p-2 rounded border border-rose-100 italic">
                Feedback: "{request.adminNotes}"
              </p>
            )}
            <p className="text-[11px] text-rose-700/80 pt-1">
              You may update your details below and re-submit for review.
            </p>
          </div>
        </Card>
      )}

      <Card className="p-6 sm:p-8 space-y-6">
        <div className="border-b border-[var(--border-dk)] pb-4">
          <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">Contributor Credibility Application</h3>
          <p className="text-xs text-[#5a6e5c]">
            Please provide accurate professional information. EasiTex maintains high standards for technical sustainability guides.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-[var(--r)] font-medium">
            {error}
          </div>
        )}

        {success && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-[var(--r)] flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Application submitted successfully! Redirecting to review...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--ink)] block">
                Organization / Company Name *
              </label>
              <input
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. EcoTextile Institute"
                className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--ink)] block">
                Areas of Expertise (Comma separated) *
              </label>
              <input
                type="text"
                required
                value={expertise}
                onChange={(e) => setExpertise(e.target.value)}
                placeholder="e.g. LCA Modeling, ESPR Regulations, CSRD"
                className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)] block">
              Professional Background & Bio *
            </label>
            <textarea
              rows={3}
              required
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              placeholder="Describe your background, years of experience, relevant certifications, and role in textile sustainability."
              className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none resize-none"
            />
            <span className="text-[10px] text-[#8a9e8c]">Minimum 10 characters.</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)] block">
              Reason for Contributing *
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="What compliance guides, LCA insights, or technical standards do you plan to contribute?"
              className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none resize-none"
            />
            <span className="text-[10px] text-[#8a9e8c]">Minimum 10 characters.</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)] block">
              LinkedIn Profile or Credibility URL *
            </label>
            <input
              type="url"
              required
              value={credibility}
              onChange={(e) => setCredibility(e.target.value)}
              placeholder="https://linkedin.com/in/your-profile"
              className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
            />
            <span className="text-[10px] text-[#8a9e8c]">Valid URL required for verification.</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--ink)] block">
              Certifications & Credentials (Optional, comma separated)
            </label>
            <input
              type="text"
              value={credentials}
              onChange={(e) => setCredentials(e.target.value)}
              placeholder="e.g. Lead ISO 14040 Auditor, M.Sc. Textile Engineering"
              className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
            />
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
              isLoading={submitting}
              className="w-full sm:w-auto text-xs bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)] font-semibold"
            >
              Submit Credibility Application
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
