import React, { useEffect, useState } from "react";
import { PublicNavbar } from "../../components/layout/PublicNavbar";
import { PublicFooter } from "../../components/layout/PublicFooter";
import { marketingService } from "../../services/marketingService";
import type { CompanyInfo, SocialLinks } from "../../services/marketingService";
import { Send, Mail, Phone, MapPin, MessageCircle, ExternalLink } from "lucide-react";

export const ContactPage: React.FC = () => {
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLinks | null>(null);

  // Form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactOrg, setContactOrg] = useState("");
  const [contactSubject, setContactSubject] = useState("");
  const [contactServiceInterest, setContactServiceInterest] = useState("COMPLIANCE");
  const [contactMsg, setContactMsg] = useState("");
  const [contactLoading, setContactLoading] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  useEffect(() => {
    marketingService.getPublicCompanyInfo().then(setCompanyInfo).catch(console.error);
    marketingService.getPublicSocialLinks().then(setSocialLinks).catch(console.error);
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMsg) {
      setContactError("Please fill in name, email and message.");
      return;
    }

    setContactLoading(true);
    setContactError(null);
    setContactSuccess(false);

    try {
      await marketingService.submitContactForm({
        name: contactName,
        email: contactEmail,
        phone: contactPhone,
        organization: contactOrg,
        subject: contactSubject || "Public Website Inquiry",
        message: contactMsg,
        serviceInterest: contactServiceInterest,
      });
      setContactSuccess(true);
      setContactName("");
      setContactEmail("");
      setContactPhone("");
      setContactOrg("");
      setContactSubject("");
      setContactMsg("");
    } catch (err: any) {
      setContactError(err.response?.data?.message || "Failed to submit inquiry. Please try again.");
    } finally {
      setContactLoading(false);
    }
  };

  const whatsAppUrl = socialLinks?.whatsAppCommunity || companyInfo?.whatsAppCommunityLink || "";

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] font-sans-ui flex flex-col justify-between">
      <PublicNavbar whatsAppUrl={whatsAppUrl} />

      <main className="pt-28 pb-20 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-12 w-full flex-grow">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Get in Touch</span>
          <h1 className="font-serif-display text-3xl sm:text-5xl text-[var(--ink)]">Contact EasiTex</h1>
          <p className="text-xs sm:text-sm text-[#5a6e5c]">
            Schedule an enterprise demonstration, discuss ESPR compliance readiness, or connect with our technical sustainability team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-8 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-6 shadow-2xs">
              <h2 className="font-serif-display text-2xl text-[var(--ink)]">Contact Information</h2>

              <div className="space-y-4 text-xs text-[#5a6e5c]">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[var(--ink)] block mb-0.5">Email Address</span>
                    <a href={`mailto:${companyInfo?.contactInformation?.email || "info@easitex.com"}`} className="hover:underline">
                      {companyInfo?.contactInformation?.email || "info@easitex.com"}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[var(--ink)] block mb-0.5">Phone Number</span>
                    <span>{companyInfo?.contactInformation?.phone || "+1 (555) 019-2834"}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[var(--ink)] block mb-0.5">Headquarters Address</span>
                    <span>{companyInfo?.contactInformation?.address || "100 Green Textile Blvd, Eco City"}</span>
                  </div>
                </div>
              </div>

              {whatsAppUrl && (
                <div className="pt-4 border-t border-[var(--border-dk)] space-y-2">
                  <span className="text-xs font-bold text-[var(--ink)] block">Instant Messaging Channel</span>
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-[var(--r)] text-center flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" /> Join Official WhatsApp Group <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right: Contact Submission Form */}
          <div className="lg:col-span-7">
            {contactSuccess && (
              <div className="p-4 mb-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-[var(--r)] text-center font-medium">
                Thanks for contacting EasiTex. Your inquiry has been logged and assigned to our team.
              </div>
            )}

            {contactError && (
              <div className="p-4 mb-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-[var(--r)] font-medium">
                {contactError}
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="p-8 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-4 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="jane@company.com"
                    className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Organization</label>
                  <input
                    type="text"
                    value={contactOrg}
                    onChange={(e) => setContactOrg(e.target.value)}
                    placeholder="EcoFabrics Mills Ltd"
                    className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Subject</label>
                  <input
                    type="text"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    placeholder="ESPR Consultation Request"
                    className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Service Interest</label>
                  <select
                    value={contactServiceInterest}
                    onChange={(e) => setContactServiceInterest(e.target.value)}
                    className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
                  >
                    <option value="COMPLIANCE">Compliance Assessment</option>
                    <option value="LCA">Life Cycle Assessment (LCA)</option>
                    <option value="DPP">Digital Product Passport (DPP)</option>
                    <option value="PPWR">Packaging / PPWR Regulation</option>
                    <option value="AI">AI Assistant Enterprise</option>
                    <option value="OTHER">General Inquiry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="How can EasiTex support your organization's sustainability goals?"
                  className="w-full p-2.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={contactLoading}
                className="w-full py-3 bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] font-semibold text-xs rounded-[var(--r)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> {contactLoading ? "Sending..." : "Submit Inquiry"}
              </button>
            </form>
          </div>
        </div>
      </main>

      <PublicFooter socialLinks={socialLinks} />
    </div>
  );
};
