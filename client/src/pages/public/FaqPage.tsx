import React, { useEffect, useState } from "react";
import { PublicNavbar } from "../../components/layout/PublicNavbar";
import { PublicFooter } from "../../components/layout/PublicFooter";
import { marketingService } from "../../services/marketingService";
import type { FAQ, SocialLinks } from "../../services/marketingService";
import { ChevronDown, HelpCircle, Search } from "lucide-react";

export const FaqPage: React.FC = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinks | null>(null);
  const [activeFaqId, setActiveFaqId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");

  useEffect(() => {
    marketingService.getPublicFaqs().then(setFaqs).catch(console.error);
    marketingService.getPublicSocialLinks().then(setSocialLinks).catch(console.error);
  }, []);

  const categories = ["ALL", "GENERAL", "COMPLIANCE", "LCA", "DPP", "PACKAGING", "AI ASSISTANT"];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = activeCategory === "ALL" || faq.category?.toUpperCase() === activeCategory;
    const matchesSearch = searchQuery === "" ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const whatsAppUrl = socialLinks?.whatsAppCommunity || "";

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] font-sans-ui flex flex-col justify-between">
      <PublicNavbar whatsAppUrl={whatsAppUrl} />

      <main className="pt-28 pb-20 px-4 sm:px-8 lg:px-16 max-w-4xl mx-auto space-y-10 w-full flex-grow">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Got Questions?</span>
          <h1 className="font-serif-display text-3xl sm:text-5xl text-[var(--ink)]">Frequently Asked Questions</h1>
          <p className="text-xs sm:text-sm text-[#5a6e5c]">
            Everything you need to know about EasiTex ESPR compliance assessment, Life Cycle Assessment modeling, and Digital Product Passports.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-xl mx-auto">
          <Search className="w-4 h-4 text-[var(--sage)] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions or keywords..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[var(--border-dk)] rounded-[var(--r)] text-xs text-[var(--ink)] focus:outline-none shadow-2xs"
          />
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
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq) => {
              const isOpen = activeFaqId === faq._id;
              return (
                <div key={faq._id} className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-2xs">
                  <button
                    onClick={() => setActiveFaqId(isOpen ? null : faq._id)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm text-[var(--ink)] cursor-pointer"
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
            })
          ) : (
            <div className="text-center p-12 bg-white border border-dashed border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2">
              <HelpCircle className="w-12 h-12 text-[var(--sage)] mx-auto opacity-50" />
              <h3 className="font-serif-display text-lg text-[var(--ink)]">No matching questions found</h3>
              <p className="text-xs text-[#5a6e5c]">Try clearing your search query or choosing a different category filter.</p>
            </div>
          )}
        </div>
      </main>

      <PublicFooter socialLinks={socialLinks} />
    </div>
  );
};
