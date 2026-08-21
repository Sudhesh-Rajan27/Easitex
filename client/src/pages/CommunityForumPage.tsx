import React, { useEffect, useState } from "react";
import { useForumStore } from "../context/useForumStore";
import { useAuthStore } from "../context/useAuthStore";
import { ForumHeader } from "../components/forum/ForumHeader";
import { ForumSearch } from "../components/forum/ForumSearch";
import { CategoryFilter } from "../components/forum/CategoryFilter";
import { SortFilter } from "../components/forum/SortFilter";
import { DiscussionList } from "../components/forum/DiscussionList";
import { DiscussionDetails } from "../components/forum/DiscussionDetails";
import { CreateDiscussionModal } from "../components/forum/CreateDiscussionModal";
import { AdminModeration } from "../components/forum/AdminModeration";
import { ForumSidebar } from "../components/forum/ForumSidebar";
import { ReportModal } from "../components/forum/ReportModal";
import { DeleteConfirmationModal } from "../components/forum/DeleteConfirmationModal";
import { CheckCircle2, AlertCircle, X, MessageCircle, ExternalLink, ShieldAlert, ChevronRight } from "lucide-react";
import { marketingService } from "../services/marketingService";

export const CommunityForumPage: React.FC = () => {
  const { user } = useAuthStore();
  const {
    activeTab,
    setActiveTab,
    error,
    successMessage,
    clearError,
    clearSuccessMessage,
  } = useForumStore();

  const [whatsAppUrl, setWhatsAppUrl] = useState<string>("https://chat.whatsapp.com/EasiTexCommunity");

  useEffect(() => {
    marketingService.getPublicSocialLinks().then((data) => {
      if (data?.whatsAppCommunity) {
        setWhatsAppUrl(data.whatsAppCommunity);
      }
    }).catch(() => {});

    if (successMessage) {
      const timer = setTimeout(() => clearSuccessMessage(), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast Notifications */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-[var(--r-lg)] flex items-center justify-between shadow-xs animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{successMessage}</span>
          </div>
          <button
            onClick={clearSuccessMessage}
            className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-900 text-xs rounded-[var(--r-lg)] flex items-center justify-between shadow-xs animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button
            onClick={clearError}
            className="text-rose-700 hover:text-rose-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Render Active View */}
      {activeTab === "create" || activeTab === "edit" ? (
        <CreateDiscussionModal />
      ) : activeTab === "detail" ? (
        <DiscussionDetails />
      ) : activeTab === "admin" ? (
        <AdminModeration />
      ) : (
        /* Main Feed View with Two-Column Desktop Layout */
        <div className="space-y-6">
          <ForumHeader />

          {/* Admin Moderation Callout Banner for Admin Users */}
          {user?.role === "ADMIN" && (
            <div className="p-5 bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white rounded-[var(--r-lg)] border border-rose-500/40 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden group">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-15 bg-[radial-gradient(#f43f5e_1px,transparent_1px)] [background-size:14px_14px] pointer-events-none" />

              <div className="flex items-start sm:items-center gap-3.5 z-10">
                <div className="w-11 h-11 rounded-[var(--r-lg)] bg-rose-600/30 border border-rose-500/50 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                  <ShieldAlert className="w-6 h-6 text-rose-400 animate-pulse" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300 bg-rose-900/80 border border-rose-700 px-2 py-0.5 rounded font-sans-ui">
                      Admin Privilege Active
                    </span>
                    <span className="text-xs font-semibold text-rose-200 font-sans-ui hidden sm:inline">
                      • Community Guidelines Governance
                    </span>
                  </div>
                  <h3 className="font-serif-display text-lg text-white tracking-tight">
                    Moderation & Content Review Center
                  </h3>
                  <p className="text-xs text-rose-100/80 max-w-xl leading-relaxed font-sans-ui">
                    Evaluate reported discussions, review flagged comments, and enforce EasiTex community standards.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("admin")}
                className="shrink-0 w-full sm:w-auto z-10 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-[var(--r)] shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all hover:shadow-lg hover:scale-102 border border-rose-400/40"
              >
                <ShieldAlert className="w-4 h-4 text-white" />
                <span>Open Moderation Panel</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* WhatsApp Community Banner */}
          <div className="p-5 bg-gradient-to-r from-emerald-900/10 via-emerald-50 to-emerald-100/60 border border-emerald-300 rounded-[var(--r-lg)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs relative overflow-hidden group">
            <div className="flex items-start sm:items-center gap-3.5 z-10">
              <div className="p-3 bg-[#25D366] text-white rounded-full shrink-0 shadow-md group-hover:scale-105 transition-transform">
                <MessageCircle className="w-6 h-6 fill-white stroke-none" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-900 bg-emerald-200/80 px-2 py-0.5 rounded font-sans-ui">
                    Official Community
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 font-sans-ui hidden sm:inline">
                    • Instant Regulatory Updates & Industry Network
                  </span>
                </div>
                <h3 className="font-serif-display text-lg text-[var(--ink)] tracking-tight">
                  Join the EasiTex WhatsApp Textile Network
                </h3>
                <p className="text-xs text-[#4a5c4c] max-w-xl leading-relaxed font-sans-ui">
                  Connect directly with sustainability directors, LCA experts, and textile compliance leads to receive instant ESPR alerts and build professional connections.
                </p>
              </div>
            </div>
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 w-full sm:w-auto z-10"
            >
              <button className="w-full sm:w-auto px-5 py-2.5 bg-[#25D366] hover:bg-[#1ebd59] text-white font-bold text-xs rounded-[var(--r)] shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all hover:shadow-lg">
                <MessageCircle className="w-4 h-4 fill-white stroke-none" />
                <span>Join WhatsApp Group</span>
                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
              </button>
            </a>
          </div>

          {/* Search Bar & Sorting Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-[var(--r-lg)] border border-[var(--border-dk)] shadow-2xs">
            <ForumSearch />
            <div className="shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border-dk)]">
              <SortFilter />
            </div>
          </div>

          {/* Category Filter Pills */}
          <CategoryFilter />

          {/* Main 2-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Main Content (Discussion List) */}
            <div className="lg:col-span-2 space-y-4">
              <DiscussionList />
            </div>

            {/* Sidebar */}
            <div className="hidden lg:block space-y-6">
              <ForumSidebar />
            </div>
          </div>
        </div>
      )}

      {/* Global Modals */}
      <ReportModal />
      <DeleteConfirmationModal />
    </div>
  );
};
