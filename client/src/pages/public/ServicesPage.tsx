import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PublicNavbar } from "../../components/layout/PublicNavbar";
import { PublicFooter } from "../../components/layout/PublicFooter";
import { marketingService } from "../../services/marketingService";
import type { ServiceItem, SocialLinks } from "../../services/marketingService";
import { FileCheck, ArrowRight, ShieldCheck } from "lucide-react";

export const ServicesPage: React.FC = () => {
  const { category } = useParams<{ category?: string }>();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinks | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>(category || "ALL");

  useEffect(() => {
    marketingService.getPublicServices().then(setServices).catch(console.error);
    marketingService.getPublicSocialLinks().then(setSocialLinks).catch(console.error);
  }, []);

  const categories = ["ALL", "COMPLIANCE", "SUSTAINABILITY", "LCA", "DPP", "PPWR", "AI"];

  const filteredServices = activeCategory === "ALL"
    ? services
    : services.filter((s) => s.category?.toUpperCase() === activeCategory);

  const whatsAppUrl = socialLinks?.whatsAppCommunity || "";

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] font-sans-ui flex flex-col justify-between">
      <PublicNavbar whatsAppUrl={whatsAppUrl} />

      <main className="pt-28 pb-20 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-12 w-full flex-grow">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Sustainability Capabilities</span>
          <h1 className="font-serif-display text-3xl sm:text-5xl text-[var(--ink)]">Services & Solutions</h1>
          <p className="text-xs sm:text-sm text-[#5a6e5c]">
            Comprehensive sustainability infrastructure engineered specifically for apparel brands, textile mills, and wet processing facilities.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                activeCategory === cat
                  ? "bg-[var(--gold)] text-[var(--ink)] shadow-xs"
                  : "bg-white text-[var(--sage)] border border-[var(--border-dk)] hover:bg-[var(--cream)]"
              }`}
            >
              {cat === "PPWR" ? "Packaging / PPWR" : cat}
            </button>
          ))}
        </div>

        {/* Services Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.length > 0 ? (
            filteredServices.map((svc) => (
              <div key={svc._id} className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-4 hover:shadow-md transition-shadow">
                <div className="p-3 rounded-full bg-[var(--cream)] w-fit border border-[var(--border-dk)] text-[var(--ink)]">
                  <FileCheck className="w-6 h-6 text-[var(--gold)]" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--sage)]">{svc.category}</span>
                  <h3 className="font-serif-display text-xl text-[var(--ink)]">{svc.title}</h3>
                </div>
                <p className="text-xs text-[#5a6e5c] leading-relaxed">{svc.shortDescription || svc.description}</p>

                {svc.features && svc.features.length > 0 && (
                  <ul className="text-xs text-[#4a5c4c] space-y-1 pt-2 border-t border-[var(--border-dk)]">
                    {svc.features.map((feat, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" /> {feat}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-2">
                  <Link to={svc.ctaRoute || "/register"}>
                    <button className="px-4 py-2 bg-[var(--gold)] text-[var(--ink)] font-semibold text-xs rounded-[var(--r)] hover:bg-[var(--gold-lt)] cursor-pointer flex items-center gap-1.5">
                      {svc.ctaText || "Explore Solution"} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center p-12 bg-white border border-dashed border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2">
              <FileCheck className="w-12 h-12 text-[var(--sage)] mx-auto opacity-50" />
              <h3 className="font-serif-display text-lg text-[var(--ink)]">No services found in "{activeCategory}"</h3>
              <p className="text-xs text-[#5a6e5c]">Select another category to view EasiTex sustainability capabilities.</p>
            </div>
          )}
        </div>
      </main>

      <PublicFooter socialLinks={socialLinks} />
    </div>
  );
};
