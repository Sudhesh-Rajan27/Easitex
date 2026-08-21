import React, { useEffect, useState } from "react";
import { PublicNavbar } from "../../components/layout/PublicNavbar";
import { PublicFooter } from "../../components/layout/PublicFooter";
import { marketingService } from "../../services/marketingService";
import type { CompanyInfo, ChiefMentor, TeamMember, Milestone, Credential, SocialLinks } from "../../services/marketingService";
import { Globe, Scale, ShieldCheck, Users, Award, Volume2, ExternalLink } from "lucide-react";

export const AboutPage: React.FC = () => {
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [chiefMentor, setChiefMentor] = useState<ChiefMentor | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinks | null>(null);

  useEffect(() => {
    marketingService.getPublicCompanyInfo().then(setCompanyInfo).catch(console.error);
    marketingService.getPublicChiefMentor().then(setChiefMentor).catch(console.error);
    marketingService.getPublicTeam().then(setTeam).catch(console.error);
    marketingService.getPublicMilestones().then(setMilestones).catch(console.error);
    marketingService.getPublicCredentials().then(setCredentials).catch(console.error);
    marketingService.getPublicSocialLinks().then(setSocialLinks).catch(console.error);
  }, []);

  const whatsAppUrl = socialLinks?.whatsAppCommunity || companyInfo?.whatsAppCommunityLink || "";

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] font-sans-ui flex flex-col justify-between">
      <PublicNavbar whatsAppUrl={whatsAppUrl} />

      <main className="pt-28 pb-20 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-16 w-full flex-grow">
        {/* Header Hero */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Company Overview & Leadership</span>
          <h1 className="font-serif-display text-3xl sm:text-5xl text-[var(--ink)]">About EasiTex</h1>
          <p className="text-xs sm:text-sm font-bold text-[var(--sage)] uppercase tracking-wider">
            "{companyInfo?.tagline || "Of the professionals, for the professionals and by the professionals"}"
          </p>
          <p className="text-xs sm:text-sm text-[#5a6e5c] leading-relaxed">
            {companyInfo?.introduction || "EasiTex is a professional sustainability platform for the textile industry, supporting companies in compliance, product lifecycle assessment, and action plan tracking."}
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2 shadow-2xs">
            <Globe className="w-8 h-8 text-[var(--gold)]" />
            <h3 className="font-serif-display text-lg text-[var(--ink)]">Mission</h3>
            <p className="text-xs text-[#5a6e5c] leading-relaxed">
              {companyInfo?.mission || "Accelerate global textile circularity through verifiable data, regulatory intelligence, and expert community collaboration."}
            </p>
          </div>

          <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2 shadow-2xs">
            <Scale className="w-8 h-8 text-[var(--sage)]" />
            <h3 className="font-serif-display text-lg text-[var(--ink)]">Vision</h3>
            <p className="text-xs text-[#5a6e5c] leading-relaxed">
              {companyInfo?.vision || "To become the global standard platform for textile environmental compliance and product transparency."}
            </p>
          </div>

          <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2 shadow-2xs">
            <ShieldCheck className="w-8 h-8 text-emerald-700" />
            <h3 className="font-serif-display text-lg text-[var(--ink)]">Core Values</h3>
            <ul className="text-xs text-[#5a6e5c] space-y-1 pt-1 list-disc list-inside">
              {(companyInfo?.coreValues || ["Verifiable Rigor", "Industry Collaboration", "Actionable Intelligence", "Environmental Integrity"]).map((val, idx) => (
                <li key={idx}>{val}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Founders */}
        <div className="space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Executive Leadership</span>
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[var(--ink)]">Founders & Leadership Team</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {team.map((mem) => (
              <div key={mem._id} className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] text-center space-y-3 shadow-2xs">
                <div className="w-20 h-20 rounded-full bg-[var(--cream)] border border-[var(--border-dk)] mx-auto flex items-center justify-center font-bold text-xl text-[var(--ink)] overflow-hidden">
                  {mem.profileImage || mem.image ? (
                    <img src={mem.profileImage || mem.image} alt={mem.name} className="w-full h-full object-cover" />
                  ) : (
                    <Users className="w-8 h-8 text-[var(--sage)]" />
                  )}
                </div>
                <div>
                  <h4 className="font-serif-display text-base text-[var(--ink)]">{mem.name}</h4>
                  <p className="text-xs font-semibold text-[var(--sage)]">{mem.designation}</p>
                </div>
                <p className="text-xs text-[#5a6e5c] leading-relaxed">{mem.shortBio || mem.bio}</p>
                {(mem.linkedinUrl || mem.linkedIn) && (
                  <a
                    href={mem.linkedinUrl || mem.linkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline"
                  >
                    LinkedIn Profile <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Chief Mentor */}
        {chiefMentor && (
          <div className="p-8 bg-[var(--ink)] text-[var(--parchment)] rounded-[var(--r-lg)] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--gold-lt)]">Chief Sustainability Advisor</span>
              <h3 className="font-serif-display text-2xl text-[var(--parchment)]">{chiefMentor.name}</h3>
              <p className="text-xs font-semibold text-[var(--sage-lt)]">{chiefMentor.designation}</p>
              <p className="text-xs text-[var(--sage-lt)] max-w-xl leading-relaxed">{chiefMentor.bio}</p>
            </div>
            {chiefMentor.linkedinUrl && (
              <a href={chiefMentor.linkedinUrl} target="_blank" rel="noopener noreferrer">
                <button className="px-5 py-2.5 bg-[var(--gold)] text-[var(--ink)] font-semibold text-xs rounded-[var(--r)] shrink-0 cursor-pointer">
                  Connect on LinkedIn
                </button>
              </a>
            )}
          </div>
        )}

        {/* Milestones */}
        <div className="space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Timeline</span>
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[var(--ink)]">Milestones</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {milestones.map((m, idx) => (
              <div key={m._id || idx} className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2 shadow-2xs">
                <span className="text-2xl font-serif-display text-[var(--gold)] font-bold block">{m.date}</span>
                <h4 className="font-serif-display text-base text-[var(--ink)]">{m.title}</h4>
                <p className="text-xs text-[#5a6e5c] leading-relaxed">{m.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Credentials & Audio Credentials */}
        <div className="space-y-6">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Verified Standards</span>
            <h3 className="font-serif-display text-2xl text-[var(--ink)]">Credentials & Certifications</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {credentials.map((c) => (
              <div key={c._id} className="p-5 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-3">
                <div className="flex items-center justify-between">
                  <Award className="w-5 h-5 text-[var(--gold)]" />
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {c.verificationStatus}
                  </span>
                </div>
                <h4 className="font-serif-display text-sm text-[var(--ink)]">{c.title}</h4>
                <p className="text-[11px] text-[#5a6e5c]">{c.organization}</p>
                {c.audioUrl && (
                  <div className="pt-2 border-t border-[var(--border-dk)] space-y-1">
                    <span className="text-[10px] font-bold text-[var(--sage)] flex items-center gap-1">
                      <Volume2 className="w-3.5 h-3.5" /> Audio Credential Verification:
                    </span>
                    <audio controls src={c.audioUrl} className="w-full h-8 text-xs" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      <PublicFooter socialLinks={socialLinks} />
    </div>
  );
};
