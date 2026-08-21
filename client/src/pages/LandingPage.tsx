import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { marketingService } from "../services/marketingService";
import { knowledgeService } from "../services/knowledgeService";
import { PublicNavbar } from "../components/layout/PublicNavbar";
import { PublicFooter } from "../components/layout/PublicFooter";
import { VideoModal } from "../components/ui/VideoModal";
import type {
  HeroConfig,
  ChiefMentor,
  Credential,
  ServiceItem,
  Milestone,
  TeamMember,
  TutorialVideo,
  FAQ,
  CompanyInfo,
  SocialLinks,
  PlatformConfig,
} from "../services/marketingService";
import type { KnowledgeArticle } from "../services/knowledgeService";

// Lucide Icons
import {
  Play,
  ArrowRight,
  ChevronDown,
  ExternalLink,
  FileCheck,
  Calculator,
  QrCode,
  Bot,
  Users,
  Send,
  ShieldCheck,
  Sparkles,
  MessageCircle,
  CheckCircle2,
  Globe,
  Recycle,
  Truck,
  RefreshCw,
  Activity,
  HelpCircle,
  Database,
  Search,
  TrendingUp,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export const LandingPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Interactive states
  const [activeFaqId, setActiveFaqId] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<{ id: string; title: string } | null>(null);
  const [activeLifecycleIndex, setActiveLifecycleIndex] = useState(0);

  // Marketing data states
  const [heroConfig, setHeroConfig] = useState<HeroConfig | null>(null);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [_chiefMentor, setChiefMentor] = useState<ChiefMentor | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLinks | null>(null);
  const [platformConfig, setPlatformConfig] = useState<PlatformConfig | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [_team, setTeam] = useState<TeamMember[]>([]);
  const [, setCredentials] = useState<Credential[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [tutorials, setTutorials] = useState<TutorialVideo[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [insights, setInsights] = useState<KnowledgeArticle[]>([]);

  // Contact form state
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
    // Fetch data
    marketingService.getPublicHome().then((homeData) => {
      if (homeData) {
        if (homeData.hero) setHeroConfig(homeData.hero);
        if (homeData.company) setCompanyInfo(homeData.company);
        if (homeData.chiefMentor) setChiefMentor(homeData.chiefMentor);
        if (homeData.socialLinks) setSocialLinks(homeData.socialLinks);
        if (homeData.milestones) setMilestones(homeData.milestones);
        if (homeData.founders) setTeam(homeData.founders);
        if (homeData.credentials) setCredentials(homeData.credentials);
        if (homeData.services) setServices(homeData.services);
        if (homeData.tutorials) setTutorials(homeData.tutorials);
        if (homeData.faqs) setFaqs(homeData.faqs);
      }
    }).catch((err) => {
      console.warn("Public home API warning, loading fallback endpoints:", err);
      marketingService.getPublicHero().then(setHeroConfig).catch(() => {});
      marketingService.getPublicCompanyInfo().then(setCompanyInfo).catch(() => {});
      marketingService.getPublicChiefMentor().then(setChiefMentor).catch(() => {});
      marketingService.getPublicSocialLinks().then(setSocialLinks).catch(() => {});
      marketingService.getPublicMilestones().then(setMilestones).catch(() => {});
      marketingService.getPublicTeam().then(setTeam).catch(() => {});
      marketingService.getPublicCredentials().then(setCredentials).catch(() => {});
      marketingService.getPublicServices().then(setServices).catch(() => {});
      marketingService.getPublicTutorials().then(setTutorials).catch(() => {});
      marketingService.getPublicFaqs().then(setFaqs).catch(() => {});
    });

    marketingService.getPublicPlatformConfig().then(setPlatformConfig).catch(() => {});

    knowledgeService
      .listArticles({ limit: 4 })
      .then((res) => {
        if (res.success && res.data) {
          setInsights(res.data);
        }
      })
      .catch(console.error);
  }, []);

  // Hero Entrance & Scroll Animations (Runs ONCE on mount)
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Hero entrance timeline
      const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      heroTl
        .fromTo(
          ".gsap-hero-badge",
          { opacity: 0, y: -20, scale: 0.92 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, delay: 0.1 }
        )
        .fromTo(
          ".gsap-hero-tagline",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8 },
          "-=0.4"
        )
        .fromTo(
          ".gsap-hero-title",
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 1.0 },
          "-=0.5"
        )
        .fromTo(
          ".gsap-hero-desc",
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.9 },
          "-=0.6"
        )
        .fromTo(
          ".gsap-hero-cta",
          { opacity: 0, y: 25, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.12 },
          "-=0.5"
        )
        .fromTo(
          ".gsap-hero-metric",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 },
          "-=0.4"
        )
        .fromTo(
          ".gsap-hero-card",
          { opacity: 0, x: 60, scale: 0.95 },
          { opacity: 1, x: 0, scale: 1, duration: 1.2 },
          "-=1.1"
        );

      // 2. Section scroll reveals
      const revealElements = gsap.utils.toArray<HTMLElement>(".gsap-reveal");
      revealElements.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 82%",
              toggleActions: "play none none none",
              once: true,
            },
          }
        );
      });

      // 3. Staggered card reveals within sections
      const staggerContainers = gsap.utils.toArray<HTMLElement>(".gsap-stagger-container");
      staggerContainers.forEach((container) => {
        const children = container.querySelectorAll(".gsap-stagger-item");
        if (children.length > 0) {
          gsap.fromTo(
            children,
            { opacity: 0, y: 45, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.12,
              scrollTrigger: {
                trigger: container,
                start: "top 82%",
                toggleActions: "play none none none",
                once: true,
              },
            }
          );
        }
      });

      // 4. Knowledge Powerhouse custom scroll animation timeline
      const kpSection = document.querySelector(".gsap-kp-section");
      if (kpSection) {
        const kpTl = gsap.timeline({
          scrollTrigger: {
            trigger: kpSection,
            start: "top 78%",
            toggleActions: "play none none none",
            once: true,
          },
        });

        kpTl
          .fromTo(
            ".gsap-kp-badge",
            { opacity: 0, scale: 0.82, y: -15 },
            { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.7)" }
          )
          .fromTo(
            ".gsap-kp-title",
            { opacity: 0, y: 35 },
            { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
            "-=0.3"
          )
          .fromTo(
            ".gsap-kp-sub",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
            "-=0.4"
          )
          .fromTo(
            ".gsap-kp-pillar",
            { opacity: 0, y: 55, scale: 0.94 },
            { opacity: 1, y: 0, scale: 1, duration: 0.85, stagger: 0.18, ease: "power3.out" },
            "-=0.3"
          );
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  // Refresh ScrollTrigger positions safely when dynamic section content loads
  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);
    return () => clearTimeout(timer);
  }, [services, tutorials, faqs, insights]);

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

  const whatsAppUrl = socialLinks?.whatsAppCommunity || companyInfo?.whatsAppCommunityLink || "https://chat.whatsapp.com/example";

  const lifecycleStages = [
    {
      title: "Compliance Gap Check",
      desc: "Evaluate product and facility readiness against applicable and upcoming EU ESPR requirements, with actionable 90-day improvement targets.",
      icon: FileCheck,
      tag: "Gap Audit",
    },
    {
      title: "Life Cycle Assessment",
      desc: "Calculate carbon, water, and energy footprints using ISO 14040/14044-aligned LCA methodology.",
      icon: Calculator,
      tag: "Impact Calculation",
    },
    {
      title: "Digital Product Passport",
      desc: "Create PDF-based Digital Product Passports with detailed product, fibre composition, traceability, and circularity information.",
      icon: QrCode,
      tag: "Traceability QR",
    },
    {
      title: "Upcycling Optimization",
      desc: "Identify pre-consumer textile waste streams and opportunities for higher-value reuse, upcycling, and recycled yarn production.",
      icon: RefreshCw,
      tag: "Waste Upcycling",
    },
    {
      title: "Recyclability Design",
      desc: "Assess material composition and product design to improve recyclability and end-of-life circularity.",
      icon: Recycle,
      tag: "Circular Design",
    },
    {
      title: "Low-Emission Logistics",
      desc: "Track supply-chain transportation activity and estimate logistics-related carbon emissions across international hubs.",
      icon: Truck,
      tag: "Green Transit",
    },
  ];

  return (
    <div ref={containerRef} className="min-h-screen bg-[var(--cream)] text-[var(--ink)] font-sans-ui selection:bg-[var(--gold)] selection:text-[var(--ink)] overflow-x-hidden">
      {/* PUBLIC NAVBAR */}
      <PublicNavbar whatsAppUrl={whatsAppUrl} />

      {/* ───────────────────────────────────────────────── */}
      {/* 1. CREATIVE HERO SECTION (ASYMMETRIC SPLIT)       */}
      {/* ───────────────────────────────────────────────── */}
      <section id="hero" className="relative min-h-[92vh] bg-gradient-to-b from-[#162318] via-[var(--ink)] to-[#18261a] text-[var(--parchment)] pt-32 pb-24 px-4 sm:px-8 lg:px-16 flex items-center overflow-hidden">
        {/* Subtle Ambient Background Grids */}
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Column: Editorial Headline & Copy */}
          <div className="lg:col-span-7 space-y-7 text-left">
            <div className="gsap-hero-badge inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--gold)]/10 border border-[var(--gold)]/30 text-[var(--gold-lt)] text-xs font-semibold tracking-wide backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-[var(--gold)] animate-spin-slow" /> ESPR & Textile Sustainability Intelligence
            </div>

            <div className="space-y-3">
              <p className="gsap-hero-tagline text-xs sm:text-sm font-bold tracking-widest uppercase text-[var(--gold-lt)] font-mono">
                "{heroConfig?.tagline || companyInfo?.tagline || "Of the professionals, for the professionals and by the professionals."}"
              </p>
              <h1 className="gsap-hero-title font-serif-display text-4xl sm:text-5xl lg:text-6xl text-[var(--parchment)] leading-[1.12] tracking-tight">
                {heroConfig?.headline && !heroConfig.headline.toLowerCase().includes("updated")
                  ? heroConfig.headline
                  : "AI-Powered ESPR Textile Compliance Platform"}
              </h1>
            </div>

            <p className="gsap-hero-desc text-sm sm:text-base text-[var(--sage-lt)] leading-relaxed max-w-xl">
              {heroConfig?.introduction || companyInfo?.introduction || "Empowering textile leaders with LCA and Digital Product Passport intelligence."}
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link to="/register" className="gsap-hero-cta">
                <button className="px-8 py-4 bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] font-bold text-xs sm:text-sm rounded-[var(--r)] shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-2">
                  Start Free Assessment <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              {whatsAppUrl && (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gsap-hero-cta px-6 py-4 bg-emerald-700/80 hover:bg-emerald-600 text-white font-semibold text-xs sm:text-sm rounded-[var(--r)] flex items-center gap-2 transition-all shadow-md"
                >
                  <MessageCircle className="w-4 h-4" /> Join WhatsApp Group
                </a>
              )}
            </div>

            {/* Metrics Ribbon */}
            <div className="pt-6 border-t border-white/10 grid grid-cols-2 gap-8 text-left max-w-md">
              <div className="gsap-hero-metric">
                <span className="font-serif-display text-2xl sm:text-3xl font-bold text-[var(--gold)] block">99.4%</span>
                <span className="text-[11px] sm:text-xs text-[var(--sage-lt)]">ESPR Audit Precision</span>
              </div>
              <div className="gsap-hero-metric">
                <span className="font-serif-display text-2xl sm:text-3xl font-bold text-sky-400 block">ISO 14040</span>
                <span className="text-[11px] sm:text-xs text-[var(--sage-lt)]">Compliant Modeling</span>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Core Engine Showcase */}
          <div className="lg:col-span-5 gsap-hero-card">
            <div className="bg-white/5 border border-white/15 backdrop-blur-xl rounded-[var(--r-lg)] p-7 space-y-6 shadow-2xl relative">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[var(--gold)]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--gold-lt)]">EasiTex Core Engine</span>
                </div>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="p-4 rounded-[var(--r)] bg-white/5 border border-white/10 flex items-center justify-between hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <FileCheck className="w-5 h-5 text-[var(--gold)]" />
                    <div>
                      <span className="font-semibold block text-[var(--parchment)]">Compliance Assessment</span>
                      <span className="text-[10px] text-[var(--sage-lt)]">90-Day Action Roadmap</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-emerald-500/20 text-emerald-300">
                    ESPR Ready
                  </span>
                </div>

                <div className="p-4 rounded-[var(--r)] bg-white/5 border border-white/10 flex items-center justify-between hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <Calculator className="w-5 h-5 text-emerald-400" />
                    <div>
                      <span className="font-semibold block text-[var(--parchment)]">LCA Impact Modeling</span>
                      <span className="text-[10px] text-[var(--sage-lt)]">Carbon & Water Footprint</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">ISO 14040/14044</span>
                </div>

                <div className="p-4 rounded-[var(--r)] bg-white/5 border border-white/10 flex items-center justify-between hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <Bot className="w-5 h-5 text-sky-400" />
                    <div>
                      <span className="font-semibold block text-[var(--parchment)]">AI Assistant</span>
                      <span className="text-[10px] text-[var(--sage-lt)]">RAG & Regulatory Intelligence</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                    24/7 Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 1.5. OUR SOLUTION: THE KNOWLEDGE POWERHOUSE       */}
      {/* ───────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-16 gsap-reveal gsap-kp-section">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--gold)]/15 border border-[var(--gold)]/30 text-[var(--gold)] text-xs font-bold uppercase tracking-widest font-sans-ui gsap-kp-badge">
            <Sparkles className="w-3.5 h-3.5 text-[var(--gold)] animate-pulse" />
            <span>OUR SOLUTION: THE KNOWLEDGE POWERHOUSE</span>
          </div>

          <h2 className="font-serif-display text-3xl sm:text-5xl text-[var(--ink)] leading-tight tracking-tight gsap-kp-title">
            Our Solution: The Knowledge Powerhouse
          </h2>

          <div className="space-y-3 gsap-kp-sub">
            <p className="text-xs sm:text-base text-[#4a5c4c] leading-relaxed max-w-2xl mx-auto font-sans-ui italic">
              "EasiTex’s AI-powered platform, <strong className="text-[var(--ink)] font-semibold font-serif-display">Knowledge Powerhouse</strong>, solves these compliance & sustainability challenges by providing stakeholders with the critical intelligence needed to navigate the green transition."
            </p>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--ink)] text-[var(--gold-lt)] text-xs font-semibold shadow-md font-sans-ui">
              <Search className="w-3.5 h-3.5 text-[var(--gold)]" />
              <span>First AI search engine for sustainability</span>
            </div>
          </div>
        </div>

        {/* 3 Pillars Flow Diagram (Matching Slide Architecture) */}
        <div className="relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-1/2 left-16 right-16 h-0.5 border-t-2 border-dashed border-[var(--gold)]/40 -translate-y-8 z-0" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10 gsap-stagger-container">
            {/* Pillar 1: Centralizes Fragmented Data */}
            <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-8 text-center space-y-5 shadow-2xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group flex flex-col justify-between gsap-kp-pillar gsap-stagger-item">
              <div className="space-y-4">
                <div className="w-20 h-20 rounded-full bg-amber-50 border-4 border-[var(--gold)] text-[var(--ink)] mx-auto flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                  <Database className="w-9 h-9 text-[var(--gold)]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)] block font-sans-ui mb-1">
                    Pillar 01
                  </span>
                  <h3 className="font-serif-display text-xl text-[var(--ink)] tracking-tight">
                    Centralizes Fragmented Data
                  </h3>
                </div>
                <p className="text-xs text-[#4a5c4c] leading-relaxed font-sans-ui">
                  Gathers sustainability metrics, complex EU regulations, and material innovations into a single, comprehensive platform.
                </p>
              </div>
              <div className="pt-3 border-t border-[var(--border-dk)] text-[11px] font-semibold text-[var(--sage)] flex flex-wrap justify-center gap-2 font-sans-ui">
                <span className="px-2.5 py-1 rounded bg-[var(--cream)] border border-[var(--border-dk)]">ESPR Directives</span>
                <span className="px-2.5 py-1 rounded bg-[var(--cream)] border border-[var(--border-dk)]">ISO Standards</span>
              </div>
            </div>

            {/* Pillar 2: Transforms Data into Actionable Insights (FEATURED CENTER ENGINE) */}
            <div className="bg-[var(--ink)] text-[var(--parchment)] border border-[var(--gold)]/40 rounded-[var(--r-lg)] p-8 text-center space-y-5 shadow-xl hover:-translate-y-2 transition-all duration-300 group flex flex-col justify-between relative overflow-hidden gsap-kp-pillar gsap-stagger-item">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:14px_14px] pointer-events-none" />

              <div className="space-y-4 relative z-10">
                <div className="w-20 h-20 rounded-full bg-[var(--gold)]/20 border-4 border-[var(--gold)] text-[var(--gold-lt)] mx-auto flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Sparkles className="w-9 h-9 text-[var(--gold)] animate-pulse" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold-lt)] block font-sans-ui mb-1">
                    Core AI Engine
                  </span>
                  <h3 className="font-serif-display text-xl text-[var(--parchment)] tracking-tight">
                    Transforms Data Into Actionable Insights
                  </h3>
                </div>
                <p className="text-xs text-[var(--sage-lt)] leading-relaxed font-sans-ui">
                  Empowers the textile & fashion industry to confidently evaluate risks, calculate footprints, and adopt sustainable practices.
                </p>
              </div>
              <div className="pt-3 border-t border-white/10 text-[11px] font-semibold text-[var(--gold-lt)] flex flex-wrap justify-center gap-2 font-sans-ui relative z-10">
                <span className="px-2.5 py-1 rounded bg-white/10 border border-white/10">RAG AI Search</span>
                <span className="px-2.5 py-1 rounded bg-white/10 border border-white/10">Action Roadmaps</span>
              </div>
            </div>

            {/* Pillar 3: Empowers the Industry */}
            <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-8 text-center space-y-5 shadow-2xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group flex flex-col justify-between gsap-kp-pillar gsap-stagger-item">
              <div className="space-y-4">
                <div className="w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-500 text-emerald-800 mx-auto flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="w-9 h-9 text-emerald-600" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block font-sans-ui mb-1">
                    Pillar 03
                  </span>
                  <h3 className="font-serif-display text-xl text-[var(--ink)] tracking-tight">
                    Empowers the Industry
                  </h3>
                </div>
                <p className="text-xs text-[#4a5c4c] leading-relaxed font-sans-ui">
                  Ensures seamless compliance verification and unlocks new sustainable business opportunities across global markets.
                </p>
              </div>
              <div className="pt-3 border-t border-[var(--border-dk)] text-[11px] font-semibold text-[var(--sage)] flex flex-wrap justify-center gap-2 font-sans-ui">
                <span className="px-2.5 py-1 rounded bg-[var(--cream)] border border-[var(--border-dk)]">Digital Passports</span>
                <span className="px-2.5 py-1 rounded bg-[var(--cream)] border border-[var(--border-dk)]">Market Growth</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 2. CONNECTED SUSTAINABILITY ARCHITECTURE (ABOUT)  */}
      {/* ───────────────────────────────────────────────── */}
      <section id="about" className="py-24 px-4 sm:px-8 lg:px-16 bg-gradient-to-b from-[var(--cream)] to-[#f4eee6] gsap-reveal">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Narrative Column */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Connected Sustainability Architecture</span>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink)] leading-snug">
              End-to-End Circularity Lifecycle
            </h2>
            <p className="text-xs sm:text-sm text-[#5a6e5c] leading-relaxed">
              Sustainability is an integrated connected lifecycle rather than isolated calculations. Select any stage to inspect EasiTex capabilities.
            </p>

            {/* Active Stage Detail Card */}
            <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-3 shadow-md border-l-4 border-l-[var(--gold)]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[var(--cream)] text-[var(--sage)]">
                  Stage 0{activeLifecycleIndex + 1}
                </span>
                <span className="text-xs font-bold text-[var(--gold)]">{lifecycleStages[activeLifecycleIndex].tag}</span>
              </div>
              <h3 className="font-serif-display text-xl text-[var(--ink)]">{lifecycleStages[activeLifecycleIndex].title}</h3>
              <p className="text-xs text-[#5a6e5c] leading-relaxed">{lifecycleStages[activeLifecycleIndex].desc}</p>
            </div>
          </div>

          {/* Right Stage Cards Stack */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 gsap-stagger-container">
            {lifecycleStages.map((stg, idx) => {
              const IconComp = stg.icon;
              const isSelected = activeLifecycleIndex === idx;
              return (
                <div
                  key={idx}
                  onClick={() => setActiveLifecycleIndex(idx)}
                  className={`p-6 rounded-[var(--r-lg)] cursor-pointer transition-all duration-300 border gsap-stagger-item ${
                    isSelected
                      ? "bg-white border-[var(--gold)] shadow-md -translate-y-1"
                      : "bg-white/80 border-[var(--border-dk)] hover:bg-white hover:border-gray-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2.5 rounded-full ${isSelected ? "bg-[var(--gold)] text-[var(--ink)]" : "bg-[var(--cream)] text-[var(--sage)]"}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span className="font-serif-display font-bold text-lg text-gray-300">0{idx + 1}</span>
                  </div>
                  <h4 className="font-serif-display text-base text-[var(--ink)] mb-1">{stg.title}</h4>
                  <p className="text-xs text-[#5a6e5c] line-clamp-2 leading-relaxed">{stg.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 4. PLATFORM SERVICES (BENTO-BOX ASYMMETRIC GRID)  */}
      {/* ───────────────────────────────────────────────── */}
      <section id="services" className="py-24 bg-[#1b291d] text-[var(--parchment)] px-4 sm:px-8 lg:px-16 gsap-reveal">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--gold-lt)]">Sustainability Infrastructure</span>
              <h2 className="font-serif-display text-3xl sm:text-5xl text-[var(--parchment)]">Platform Services & Solutions</h2>
              <p className="text-xs sm:text-sm text-[var(--sage-lt)]">
                Engineered specifically for apparel brands, textile mills, and wet processing facilities facing mandatory EU compliance.
              </p>
            </div>
          </div>

          {/* Bento Box Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 gsap-stagger-container">
            {/* Featured Card 1 */}
            <div className="md:col-span-2 p-8 bg-white/5 border border-white/10 rounded-[var(--r-lg)] space-y-6 hover:bg-white/10 transition-all shadow-xl relative overflow-hidden group gsap-stagger-item">
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-full bg-[var(--gold)] text-[var(--ink)]">
                  <FileCheck className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ESPR Mandatory
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-serif-display text-2xl text-[var(--parchment)]">Compliance Assessment & 90-Day Action Plan</h3>
                <p className="text-xs sm:text-sm text-[var(--sage-lt)] leading-relaxed">
                  Evaluate facility readiness against EU ESPR regulations, identifying mandatory gap requirements and generating 90-Day Action Plans.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 text-[11px] text-[var(--sage-lt)]">
                <span className="px-2.5 py-1 rounded bg-black/20 border border-white/10">✓ Gap Identification</span>
                <span className="px-2.5 py-1 rounded bg-black/20 border border-white/10">✓ Regulatory Guidance</span>
                <span className="px-2.5 py-1 rounded bg-black/20 border border-white/10">✓ Automated Action Plan</span>
              </div>
              <Link to="/register" className="inline-flex items-center gap-2 text-xs font-bold text-[var(--gold)] group-hover:translate-x-1 transition-transform">
                Explore Compliance Solution <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Featured Card 2 */}
            <div className="p-8 bg-white/5 border border-white/10 rounded-[var(--r-lg)] space-y-6 hover:bg-white/10 transition-all shadow-xl group gsap-stagger-item">
              <div className="p-3 rounded-full bg-emerald-700/80 text-white w-fit">
                <Calculator className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif-display text-2xl text-[var(--parchment)]">Life Cycle Assessment</h3>
                <p className="text-xs text-[var(--sage-lt)] leading-relaxed">
                  Calculate ISO 14040/14044 compliant carbon, water, and energy footprints from spinning to wet processing.
                </p>
              </div>
              <Link to="/register" className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
                Calculate LCA Footprint <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 3 */}
            <div className="p-8 bg-white/5 border border-white/10 rounded-[var(--r-lg)] space-y-4 hover:bg-white/10 transition-all shadow-xl group gsap-stagger-item">
              <div className="p-3 rounded-full bg-sky-700/80 text-white w-fit">
                <QrCode className="w-6 h-6" />
              </div>
              <h3 className="font-serif-display text-xl text-[var(--parchment)]">Digital Product Passport</h3>
              <p className="text-xs text-[var(--sage-lt)] leading-relaxed">
                Create PDF-based Digital Product Passports with detailed product, fibre composition, traceability, and circularity information.
              </p>
              <Link to="/register" className="inline-flex items-center gap-2 text-xs font-bold text-sky-400 group-hover:translate-x-1 transition-transform">
                Generate DPP <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 4 */}
            <div className="p-8 bg-white/5 border border-white/10 rounded-[var(--r-lg)] space-y-4 hover:bg-white/10 transition-all shadow-xl group md:col-span-2 gsap-stagger-item">
              <div className="p-3 rounded-full bg-[var(--gold)]/20 text-[var(--gold-lt)] w-fit border border-[var(--gold)]/30">
                <Bot className="w-6 h-6 text-[var(--gold)]" />
              </div>
              <h3 className="font-serif-display text-xl text-[var(--parchment)]">AI Sustainability Assistant</h3>
              <p className="text-xs text-[var(--sage-lt)] leading-relaxed">
                RAG architecture offering voice-enabled, hallucination-free regulatory guidance grounded in official EU Directives.
              </p>
              <Link to="/register" className="inline-flex items-center gap-2 text-xs font-bold text-[var(--gold-lt)] group-hover:translate-x-1 transition-transform">
                Try AI Assistant <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 5. EASITEX INSIGHTS (ASYMMETRIC HERO SPLIT)        */}
      {/* ───────────────────────────────────────────────── */}
      <section id="insights" className="py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-12 gsap-reveal">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Peer-Reviewed Knowledge</span>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink)]">EasiTex Insights</h2>
            <p className="text-xs text-[#5a6e5c] max-w-xl">
              Technical guides, compliance checklists, and verified regulatory summaries authored by accredited sustainability contributors.
            </p>
          </div>
          <Link to="/register" className="shrink-0">
            <button className="px-5 py-2.5 border border-[var(--border-dk)] hover:bg-white text-xs font-semibold text-[var(--ink)] rounded-[var(--r)] cursor-pointer">
              Explore All Insights →
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              id: "rec-1",
              category: "REGULATIONS",
              date: "17/08/2026",
              title: "EU ESPR Guide for Textile Products",
              summary: "Comprehensive overview of the EU Ecodesign for Sustainable Products Regulation (ESPR), with a focus on its relevance to textile products and circularity.",
            },
            {
              id: "rec-2",
              category: "COMPLIANCE",
              date: "17/08/2026",
              title: "ESPR Readiness Checklist for Textile Manufacturers",
              summary: "A step-by-step roadmap to help textile manufacturers assess their current practices and prepare for applicable and upcoming EU ESPR requirements.",
            },
            {
              id: "rec-3",
              category: "KNOWLEDGE",
              date: "16/08/2026",
              title: "Sustainable Textile Fibers: Types, Properties & Circularity",
              summary: "Overview of natural, synthetic, recycled, and regenerated fibres, including their sustainability characteristics and considerations for circular textile design.",
            },
            {
              id: "rec-4",
              category: "GENERAL",
              date: "13/08/2026",
              title: "EasiTex Sustainability & Compliance Glossary",
              summary: "A comprehensive glossary of sustainability, circularity, compliance, and regulatory terms relevant to the textile industry, from A to Z.",
            },
          ].map((art) => (
            <div key={art.id} className="p-7 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-4 shadow-2xs hover:shadow-md hover:border-[var(--gold)] transition-all">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[var(--cream)] text-[var(--sage)] border border-[var(--border-dk)]">
                  {art.category}
                </span>
                <span className="text-[10px] font-mono text-[#8a9e8c]">{art.date}</span>
              </div>
              <h3 className="font-serif-display text-xl text-[var(--ink)] hover:text-[var(--gold)] transition-colors cursor-pointer">
                {art.title.replace(/\s*\d{8,}$/g, "").replace(/\s*\d{10,}/g, "").trim()}
              </h3>
              <p className="text-xs text-[#4a5c4c] line-clamp-2 leading-relaxed">
                {art.summary}
              </p>
              <div className="pt-3 border-t border-[var(--border-dk)] flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                  <ShieldCheck className="w-4 h-4" /> Verifiable Source References
                </span>
                <Link to="/register" className="font-bold text-[var(--ink)] hover:text-[var(--gold)]">
                  Read Article →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 6. AI ASSISTANT SHOWCASE                           */}
      {/* ───────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-b from-[var(--ink)] to-[#152016] text-[var(--parchment)] px-4 sm:px-8 lg:px-16 gsap-reveal">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold)]/10 text-[var(--gold-lt)] text-xs font-semibold border border-[var(--gold)]/30">
              <Bot className="w-4 h-4 text-[var(--gold)]" /> AI Sustainability Intelligence
            </div>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[var(--parchment)] leading-snug">
              Ask EasiTex — Your AI Sustainability Assistant
            </h2>
            <p className="text-xs sm:text-sm text-[var(--sage-lt)] leading-relaxed">
              Get clear, reliable answers to sustainability and compliance questions, grounded in official EU regulations, ISO standards, and verified EasiTex Knowledge Hub content.
            </p>

            <div className="p-5 bg-white/5 border border-white/10 rounded-[var(--r-lg)] space-y-3">
              <div className="text-xs font-bold text-[var(--gold-lt)] flex items-center gap-2">
                <span>“What does the EU ESPR mean for textile manufacturers?”</span>
              </div>
              <div className="space-y-2 pt-1 border-t border-white/10">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> EasiTex AI: Source-Backed Answer
                  </span>
                </div>
                <p className="text-xs italic text-[var(--parchment)] bg-black/30 p-4 rounded-[var(--r)] leading-relaxed border border-white/5">
                  “The EU ESPR establishes a framework to improve the sustainability and circularity of products placed on the EU market. Textile-specific requirements are being developed through product-specific measures. Explore the relevant sources and guidance to understand how they may apply to your products.”
                </p>
              </div>
            </div>

            <div>
              <Link to="/register">
                <button className="px-7 py-3.5 bg-[var(--gold)] text-[var(--ink)] font-bold text-xs sm:text-sm rounded-[var(--r)] hover:bg-[var(--gold-lt)] transition-all cursor-pointer shadow-lg flex items-center gap-2">
                  <Bot className="w-4 h-4" /> {platformConfig?.aiAssistantEnabled !== false ? "Ask EasiTex" : "Explore Platform"}
                </button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 p-7 bg-white/5 border border-white/10 rounded-[var(--r-lg)] space-y-5 backdrop-blur-md">
            <h3 className="font-serif-display text-xl text-[var(--parchment)] border-b border-white/10 pb-3">Sources & References</h3>
            <ul className="text-xs text-[var(--sage-lt)] space-y-3.5">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> EU Regulations & Official Guidance
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> ISO 14040 / 14044 LCA Standards
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> Verified EasiTex Knowledge Hub Content
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 7. VIDEO TUTORIALS (STAGGERED GALLERY)            */}
      {/* ───────────────────────────────────────────────── */}
      <section id="tutorials" className="py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-12 gsap-reveal">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Sustainability Masterclass</span>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink)]">Video Tutorials</h2>
            <p className="text-xs sm:text-sm text-[#5a6e5c]">
              Learn step-by-step ESPR compliance workflows, LCA calculation methodologies, and DPP setup guides hosted on YouTube.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tutorials.slice(0, 6).map((tut) => (
            <div key={tut._id} className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-2xs hover:shadow-md transition-shadow">
              <div
                onClick={() => setActiveVideo({ id: tut.youtubeVideoId, title: tut.title })}
                className="relative aspect-video bg-black/80 flex items-center justify-center group cursor-pointer"
              >
                {tut.thumbnailUrl ? (
                  <img src={tut.thumbnailUrl} alt={tut.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-75 transition-opacity" />
                ) : (
                  <div className="w-full h-full bg-[var(--ink)] flex items-center justify-center" />
                )}
                <div className="absolute p-3.5 rounded-full bg-[var(--gold)] text-[var(--ink)] shadow-lg group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 fill-[var(--ink)]" />
                </div>
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between text-[10px] text-[#5a6e5c]">
                  <span className="font-bold uppercase tracking-wider text-[var(--sage)]">{tut.category}</span>
                  {tut.duration && <span className="font-mono">{tut.duration}</span>}
                </div>
                <h4 className="font-serif-display text-base text-[var(--ink)]">{tut.title}</h4>
                <p className="text-xs text-[#5a6e5c] line-clamp-2 leading-relaxed">{tut.description}</p>
                <button
                  onClick={() => setActiveVideo({ id: tut.youtubeVideoId, title: tut.title })}
                  className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)] hover:text-[var(--gold)] cursor-pointer"
                >
                  Watch Tutorial Video <Play className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 8. MEET THE PEOPLE BEHIND EASITEX                 */}
      {/* ───────────────────────────────────────────────── */}
      <section id="about" className="py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-16 gsap-reveal">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--gold)] block font-sans-ui">
            THE PEOPLE BEHIND EASITEX
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink)] leading-snug">
            Experience That Understands the Industry
          </h2>
          <p className="text-xs sm:text-sm text-[#5a6e5c] max-w-2xl mx-auto leading-relaxed font-sans-ui">
            EasiTex brings together industry experience, entrepreneurial vision and professional mentorship to support businesses navigating sustainability and compliance.
          </p>
        </div>

        {/* 3 Leadership Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {[
            {
              name: "SALIL CHAWLA",
              role: "Co-Founder & Director",
              image: "/images/team/salil-chawla.jpeg",
              alt: "Salil Chawla - Co-Founder and Director of EasiTex",
              bio: "Co-founder of EasiTex Pvt Ltd, Salil Chawla is a 1988 MBA graduate from NMIMS University, Mumbai. He brings extensive global experience in the textile and fashion industry and has represented India at several international forums. He remains deeply committed to serving the trade.",
            },
            {
              name: "YEJOOR CHAWLA",
              role: "Founder",
              image: "/images/team/yejoor-chawla.jpeg",
              alt: "Yejoor Chawla - Founder of EasiTex",
              bio: "Founder of EasiTex Pvt Ltd, Yejoor Chawla is a graduate of BITS Pilani, Class of 2023, and is currently pursuing his master’s degree.",
            },
            {
              name: "Chief Mentor",
              role: "Chief Mentor",
              image: "/images/team/chief-mentor.jpeg",
              alt: "Chief Mentor - EasiTex",
              bio: "Mentoring Fashion, Apparel and Textile businesses globally. Editor-in-Chief and Publisher, DFU Publications India. Technocrat, TITS Bhiwani, with 40 years of work experience.",
            },
          ].map((person, idx) => (
            <div
              key={idx}
              className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-2xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                {/* Image Container with portrait aspect ratio */}
                <div className="relative aspect-[4/5] bg-[var(--cream)] overflow-hidden border-b border-[var(--border-dk)]">
                  <img
                    src={person.image}
                    alt={person.alt}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)]/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[var(--gold)] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
                </div>

                {/* Content */}
                <div className="p-6 space-y-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)] block font-sans-ui mb-1">
                      {person.role}
                    </span>
                    <h3 className="font-serif-display text-xl text-[var(--ink)] tracking-tight">
                      {person.name}
                    </h3>
                  </div>
                  <p className="text-xs text-[#4a5c4c] leading-relaxed font-sans-ui">
                    {person.bio}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Credibility Strip */}
        <div className="bg-[rgba(28,43,30,0.03)] border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-around gap-6 text-center">
            {[
              "NMIMS University",
              "BITS Pilani",
              "Global Textile & Fashion Experience",
              "International Forums",
              "40+ Years of Work Experience",
            ].map((fact, index) => (
              <div key={index} className="flex items-center gap-3">
                {index > 0 && <span className="hidden md:inline text-[var(--gold)] text-xs font-bold">•</span>}
                <span className="text-xs font-semibold text-[var(--ink)] tracking-wide font-sans-ui">
                  {fact}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Milestones */}
        {milestones.length > 0 && (
          <div className="space-y-6 pt-6">
            <div className="text-center max-w-3xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Growth Milestones</span>
              <h3 className="font-serif-display text-2xl text-[var(--ink)]">EasiTex Track Record</h3>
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
        )}
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 9. ACCORDION FAQS (ASYMMETRIC SPLIT)               */}
      {/* ───────────────────────────────────────────────── */}
      <section id="faq" className="py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-12 gsap-reveal">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-28">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Got Questions?</span>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink)] leading-snug">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#5a6e5c] leading-relaxed">
              Clear answers regarding EU ESPR compliance assessment, ISO LCA methodologies, and Digital Product Passports.
            </p>
            <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-3 shadow-2xs">
              <HelpCircle className="w-8 h-8 text-[var(--gold)]" />
              <h4 className="font-serif-display text-base text-[var(--ink)]">Need Specialized Enterprise Guidance?</h4>
              <p className="text-xs text-[#5a6e5c]">Our technical team is ready to evaluate your facility data pipeline.</p>
              <a href="#contact" className="inline-block text-xs font-bold text-[var(--ink)] hover:text-[var(--gold)]">
                Contact Technical Team →
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {[
              {
                id: "faq-1",
                question: "1. What is EasiTex?",
                answer: "EasiTex is a sustainability and compliance platform that helps textile businesses understand regulations, assess sustainability, and improve product circularity.",
              },
              {
                id: "faq-2",
                question: "2. What regulations does EasiTex cover?",
                answer: "EasiTex provides guidance on relevant textile sustainability regulations and standards, including EU regulations such as ESPR.",
              },
              {
                id: "faq-3",
                question: "3. Can EasiTex help with ESPR compliance?",
                answer: "Yes. EasiTex helps businesses understand applicable and upcoming ESPR requirements, identify potential gaps, and plan improvement actions.",
              },
              {
                id: "faq-4",
                question: "4. Can EasiTex assess product sustainability?",
                answer: "Yes. EasiTex can evaluate materials, fibre composition, environmental impacts, recyclability, and other sustainability parameters.",
              },
              {
                id: "faq-5",
                question: "5. Can EasiTex generate a Digital Product Passport?",
                answer: "Yes. EasiTex can organize product, material, fibre composition, traceability, and circularity information into a Digital Product Passport PDF.",
              },
              {
                id: "faq-6",
                question: "6. Are EasiTex AI answers supported by reliable sources?",
                answer: "Yes. EasiTex provides AI responses based on official regulations, standards, and verified Knowledge Hub content, with supporting sources where available.",
              },
            ].map((faq) => {
              const isOpen = activeFaqId === faq.id;
              return (
                <div key={faq.id} className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-2xs transition-all">
                  <button
                    onClick={() => setActiveFaqId(isOpen ? null : faq.id)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm text-[var(--ink)] cursor-pointer hover:bg-[var(--cream)]/50"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={`w-4 h-4 text-[var(--sage)] transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="p-5 pt-0 text-xs text-[#5a6e5c] leading-relaxed border-t border-[var(--border-dk)] bg-[var(--cream)]/30">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 11. COMMUNITY, WHATSAPP & LINKEDIN CTAS           */}
      {/* ───────────────────────────────────────────────── */}
      <section id="community" className="py-24 bg-[var(--ink)] text-[var(--parchment)] px-4 sm:px-8 lg:px-16 gsap-reveal">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--gold-lt)]">Professional Community</span>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[var(--parchment)]">Join the Textile Community</h2>
            <p className="text-xs sm:text-sm text-[var(--sage-lt)]">
              Connect directly with sustainability directors, LCA practitioners, and textile compliance leads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. WhatsApp Community */}
            <div className="p-7 bg-white/5 border border-white/10 rounded-[var(--r-lg)] space-y-4 text-center hover:bg-white/10 transition-colors shadow-xl border-t-4 border-t-emerald-500">
              <MessageCircle className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="font-serif-display text-xl text-[var(--parchment)]">WhatsApp Community</h3>
              <p className="text-xs text-[var(--sage-lt)]">Receive real-time regulatory alerts and instant chat updates.</p>
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <button className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-[var(--r)] w-full cursor-pointer flex items-center justify-center gap-2 shadow-md">
                  Join WhatsApp Group <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </a>
            </div>

            {/* 2. Community Forum (MIDDLE) */}
            <div className="p-7 bg-white/5 border border-white/10 rounded-[var(--r-lg)] space-y-4 text-center hover:bg-white/10 transition-colors shadow-xl border-t-4 border-t-[var(--gold)]">
              <Users className="w-10 h-10 text-[var(--gold)] mx-auto" />
              <h3 className="font-serif-display text-xl text-[var(--parchment)]">Community Forum</h3>
              <p className="text-xs text-[var(--sage-lt)]">Participate in compliance discussions and expert threads.</p>
              <Link to="/register">
                <button className="px-5 py-3 bg-[var(--gold)] text-[var(--ink)] font-bold text-xs rounded-[var(--r)] w-full cursor-pointer flex items-center justify-center gap-2 shadow-md hover:bg-[var(--gold-lt)] transition-all">
                  Join Forum <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>

            {/* 3. LinkedIn Network */}
            <div className="p-7 bg-white/5 border border-white/10 rounded-[var(--r-lg)] space-y-4 text-center hover:bg-white/10 transition-colors shadow-xl">
              <Globe className="w-10 h-10 text-sky-400 mx-auto" />
              <h3 className="font-serif-display text-xl text-[var(--parchment)]">LinkedIn Network</h3>
              <p className="text-xs text-[var(--sage-lt)]">Follow official EasiTex announcements and research releases.</p>
              <a
                href={socialLinks?.linkedIn || "https://linkedin.com/company/easitex"}
                target="_blank"
                rel="noopener noreferrer"
              >
                <button className="px-5 py-3 bg-sky-700 hover:bg-sky-600 text-white font-bold text-xs rounded-[var(--r)] w-full cursor-pointer flex items-center justify-center gap-2 shadow-md">
                  Follow on LinkedIn <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────── */}
      {/* 12. CONTACT FORM & FOOTER                          */}
      {/* ───────────────────────────────────────────────── */}
      <section id="contact" className="py-24 px-4 sm:px-8 lg:px-16 max-w-4xl mx-auto space-y-8 gsap-reveal">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Get in Touch</span>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink)]">Contact EasiTex</h2>
          <p className="text-xs sm:text-sm text-[#5a6e5c]">
            Schedule an enterprise demonstration or speak with our sustainability technical team.
          </p>
        </div>

        {contactSuccess && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-[var(--r)] text-center font-medium">
            Thanks for contacting EasiTex. We'll get back to you soon.
          </div>
        )}

        {contactError && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-[var(--r)] font-medium">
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
                className="w-full p-3 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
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
                className="w-full p-3 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Organization</label>
              <input
                type="text"
                value={contactOrg}
                onChange={(e) => setContactOrg(e.target.value)}
                placeholder="EcoFabrics Mills Ltd"
                className="w-full p-3 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Service Interest</label>
              <select
                value={contactServiceInterest}
                onChange={(e) => setContactServiceInterest(e.target.value)}
                className="w-full p-3 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none"
              >
                <option value="COMPLIANCE">Compliance Assessment</option>
                <option value="LCA">Life Cycle Assessment (LCA)</option>
                <option value="DPP">Digital Product Passport (DPP)</option>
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
              className="w-full p-3 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={contactLoading}
            className="w-full py-3.5 bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] font-bold text-xs rounded-[var(--r)] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
          >
            <Send className="w-4 h-4" /> {contactLoading ? "Sending..." : "Submit Inquiry"}
          </button>
        </form>
      </section>

      {/* FOOTER */}
      <PublicFooter socialLinks={socialLinks} />

      {/* YOUTUBE VIDEO MODAL */}
      {activeVideo && (
        <VideoModal
          isOpen={Boolean(activeVideo)}
          onClose={() => setActiveVideo(null)}
          title={activeVideo.title}
          youtubeVideoId={activeVideo.id}
        />
      )}
    </div>
  );
};
