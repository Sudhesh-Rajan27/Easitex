import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../context/useAuthStore";
import { Menu, X, ArrowRight } from "lucide-react";

interface PublicNavbarProps {
  whatsAppUrl?: string;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = () => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHomePage = location.pathname === "/";

  const handleNavClick = (e: React.MouseEvent, sectionId: string, routePath: string) => {
    setMobileMenuOpen(false);
    if (isHomePage) {
      e.preventDefault();
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      navigate(routePath);
    }
  };

  const navLinks = [
    { label: "About", sectionId: "about", route: "/about" },
    { label: "Services", sectionId: "services", route: "/services" },
    { label: "Insights", sectionId: "insights", route: "/insights" },
    { label: "Tutorials", sectionId: "tutorials", route: "/tutorials" },
    { label: "FAQ", sectionId: "faq", route: "/faq" },
    { label: "Community", sectionId: "community", route: "/community" },
    { label: "Contact", sectionId: "contact", route: "/contact" },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-20 bg-[#142216]/90 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 flex items-center justify-between transition-all shadow-xl">
        {/* Brand Logo */}
        <Link to="/" className="font-serif-display text-xl sm:text-2xl text-[var(--parchment)] tracking-tight flex items-center gap-2 group">
          <span>Easi<span className="text-[var(--gold)]">Tex</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-6 text-xs font-semibold text-[var(--sage-lt)]">
          {navLinks.map((link) => {
            const isActiveRoute = location.pathname === link.route;
            return (
              <a
                key={link.label}
                href={isHomePage ? `#${link.sectionId}` : link.route}
                onClick={(e) => handleNavClick(e, link.sectionId, link.route)}
                className={`hover:text-[var(--parchment)] transition-colors py-1 ${
                  isActiveRoute
                    ? "text-[var(--gold-lt)] font-bold border-b-2 border-[var(--gold)]"
                    : "text-[var(--sage-lt)] hover:text-white"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Action CTAs */}
        <div className="hidden sm:flex items-center gap-3">
          {isAuthenticated ? (
            <Link to="/dashboard">
              <button className="px-5 py-2 bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] font-bold text-xs rounded-[var(--r)] transition-all shadow-md flex items-center gap-1.5 cursor-pointer">
                Go to Web App <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-xs text-[var(--parchment)] hover:text-white font-semibold px-3 py-2 transition-colors">
                Log In
              </Link>
              <Link to="/register">
                <button className="px-5 py-2 bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] font-bold text-xs rounded-[var(--r)] transition-all shadow-md cursor-pointer">
                  Get Started
                </button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-[var(--parchment)] hover:text-white"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-20 z-40 bg-[#142216] border-b border-white/10 p-6 space-y-4 lg:hidden animate-in slide-in-from-top duration-200 shadow-2xl backdrop-blur-2xl">
          <div className="flex flex-col space-y-3 text-sm text-[var(--sage-lt)]">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={isHomePage ? `#${link.sectionId}` : link.route}
                onClick={(e) => handleNavClick(e, link.sectionId, link.route)}
                className="hover:text-white py-1 transition-colors flex items-center justify-between"
              >
                <span>{link.label}</span>
                <span className="text-[10px] text-[var(--gold-lt)] font-mono">→</span>
              </a>
            ))}
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col gap-2.5">
            {isAuthenticated ? (
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                <button className="w-full py-3 bg-[var(--gold)] text-[var(--ink)] font-bold text-xs rounded-[var(--r)] cursor-pointer">
                  Go to Web App
                </button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full py-3 bg-white/5 text-[var(--parchment)] border border-white/15 text-xs font-semibold rounded-[var(--r)] cursor-pointer">
                    Log In
                  </button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full py-3 bg-[var(--gold)] text-[var(--ink)] font-bold text-xs rounded-[var(--r)] cursor-pointer">
                    Get Started
                  </button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
