import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ExternalLink, MessageCircle, Globe } from "lucide-react";
import type { SocialLinks } from "../../services/marketingService";

interface PublicFooterProps {
  socialLinks?: SocialLinks | null;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({ socialLinks }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === "/";

  const handleLinkClick = (e: React.MouseEvent, sectionId: string) => {
    if (isHomePage) {
      e.preventDefault();
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <footer className="bg-[var(--ink)] text-[var(--sage-lt)] py-12 px-4 sm:px-8 lg:px-16 border-t border-[var(--border)] text-xs">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div className="space-y-3">
          <Link to="/" className="font-serif-display text-xl text-[var(--parchment)]">
            Easi<span className="text-[var(--gold)]">Tex</span>
          </Link>
          <p className="text-[11px] leading-relaxed">
            Professional textile sustainability, ESPR compliance, LCA impact modeling, and Digital Product Passport platform.
          </p>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-[var(--gold-lt)]">
            "Of the professionals, for the professionals and by the professionals"
          </p>
        </div>

        <div className="space-y-2">
          <span className="font-bold text-[var(--parchment)] uppercase tracking-wider text-[10px]">Platform Solutions</span>
          <ul className="space-y-1">
            <li>
              <a href="#services" onClick={(e) => handleLinkClick(e, "services")} className="hover:text-white transition-colors">
                Compliance Assessment
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => handleLinkClick(e, "services")} className="hover:text-white transition-colors">
                LCA Impact Modeling
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => handleLinkClick(e, "services")} className="hover:text-white transition-colors">
                Digital Product Passport
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <span className="font-bold text-[var(--parchment)] uppercase tracking-wider text-[10px]">Navigation & Resources</span>
          <ul className="space-y-1">
            <li>
              <a href="#about" onClick={(e) => handleLinkClick(e, "about")} className="hover:text-white transition-colors">
                About EasiTex
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => handleLinkClick(e, "services")} className="hover:text-white transition-colors">
                Platform Services
              </a>
            </li>
            <li>
              <a href="#insights" onClick={(e) => handleLinkClick(e, "insights")} className="hover:text-white transition-colors">
                EasiTex Insights
              </a>
            </li>
            <li>
              <a href="#tutorials" onClick={(e) => handleLinkClick(e, "tutorials")} className="hover:text-white transition-colors">
                Video Tutorials
              </a>
            </li>
            <li>
              <a href="#faq" onClick={(e) => handleLinkClick(e, "faq")} className="hover:text-white transition-colors">
                Frequently Asked Questions
              </a>
            </li>
            <li>
              <a href="#contact" onClick={(e) => handleLinkClick(e, "contact")} className="hover:text-white transition-colors">
                Contact & Support
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <span className="font-bold text-[var(--parchment)] uppercase tracking-wider text-[10px]">Community & Network</span>
          <ul className="space-y-1">
            {socialLinks?.whatsAppCommunity && (
              <li>
                <a
                  href={socialLinks.whatsAppCommunity}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white text-emerald-400 flex items-center gap-1 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Community <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </li>
            )}
            <li>
              <a
                href={socialLinks?.linkedIn || "https://linkedin.com/company/easitex"}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white flex items-center gap-1 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-sky-400" /> LinkedIn Network <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-[var(--border)] text-center text-[11px] text-[var(--sage-lt)]">
        <p>© {new Date().getFullYear()} EasiTex Platform. Of the professionals, for the professionals and by the professionals.</p>
      </div>
    </footer>
  );
};
