import React from "react";
import { useAuthStore } from "../../context/useAuthStore";
import { useAIChatStore } from "../../context/useAIChatStore";
import {
  ShieldCheck,
  CheckCircle2,
  FileCheck,
  BarChart3,
  ListTodo,
  Leaf,
  QrCode,
  BookOpen,
  Scale,
  Sparkles,
  ChevronRight,
  Info,
  X,
} from "lucide-react";

interface ContextPanelProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const ContextPanel: React.FC<ContextPanelProps> = ({
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const { user } = useAuthStore();
  const { sendMessage, isLoading } = useAIChatStore();

  const isCompany = user?.role === "COMPANY" || user?.role === "ADMIN";

  const companySources = [
    { name: "Company Assessment", icon: FileCheck, available: true },
    { name: "Compliance Dashboard", icon: BarChart3, available: true },
    { name: "90-Day Action Plan", icon: ListTodo, available: true },
    { name: "LCA Reports", icon: Leaf, available: true },
    { name: "Digital Product Passports", icon: QrCode, available: true },
    { name: "Knowledge Hub", icon: BookOpen, available: true },
    { name: "Regulations Engine", icon: Scale, available: true },
  ];

  const quickActions = [
    {
      label: "Explain my compliance score",
      prompt: "Explain my overall compliance score and key areas for improvement.",
      icon: BarChart3,
    },
    {
      label: "Priority compliance gaps",
      prompt: "What are my highest priority compliance gaps right now?",
      icon: ShieldCheck,
    },
    {
      label: "What to complete this week?",
      prompt: "What should I complete this week from my 90-day action plan?",
      icon: ListTodo,
    },
    {
      label: "Explain LCA carbon footprint",
      prompt: "Explain my highest-impact LCA stage and carbon footprint.",
      icon: Leaf,
    },
    {
      label: "Summarize Product Passport",
      prompt: "Summarize my Digital Product Passport status and traceability level.",
      icon: QrCode,
    },
  ];

  const handleQuickAction = (prompt: string) => {
    if (isLoading) return;
    sendMessage(prompt);
    if (onCloseMobile) onCloseMobile();
  };

  const content = (
    <div className="flex flex-col h-full bg-white border-l border-[var(--border-dk)] w-full overflow-y-auto p-4 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-dk)]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[var(--gold)]" />
          <span className="font-semibold text-xs text-[var(--ink)] uppercase tracking-wider font-sans-ui">
            Your EasiTex Context
          </span>
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1 text-[#5a6e5c] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {isCompany ? (
        <>
          {/* Active Data Sources Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#5a6e5c] uppercase tracking-wider">
                Active Data Sources
              </span>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Connected
              </span>
            </div>

            <div className="space-y-1.5 pt-1">
              {companySources.map((src, i) => {
                const Icon = src.icon;
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded-[var(--r)] bg-[var(--cream)] border border-[var(--border-dk)] text-xs text-[var(--ink)]"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon className="w-3.5 h-3.5 text-[var(--sage)] shrink-0" />
                      <span className="truncate text-[11px] font-medium">
                        {src.name}
                      </span>
                    </div>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-1" />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions Section */}
          <div className="space-y-2 pt-2 border-t border-[var(--border-dk)]">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5a6e5c] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[var(--gold)]" />
              <span>Company Quick Actions</span>
            </div>

            <div className="space-y-1.5 pt-1">
              {quickActions.map((qa, i) => {
                const Icon = qa.icon;
                return (
                  <button
                    key={i}
                    disabled={isLoading}
                    onClick={() => handleQuickAction(qa.prompt)}
                    className="w-full text-left p-2.5 rounded-[var(--r)] bg-white border border-[var(--border-dk)] hover:bg-[rgba(201,168,76,0.1)] hover:border-[var(--gold)]/50 transition-all cursor-pointer group flex items-center justify-between disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon className="w-3.5 h-3.5 text-[var(--gold)] shrink-0 group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-[var(--ink)] font-medium truncate">
                        {qa.label}
                      </span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#5a6e5c] group-hover:text-[var(--ink)] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Privacy Note */}
          <div className="p-3 bg-[var(--cream)] border border-[var(--border-dk)] rounded-[var(--r)] text-[11px] text-[#5a6e5c] space-y-1">
            <div className="flex items-center gap-1 font-semibold text-[var(--ink)]">
              <Info className="w-3.5 h-3.5 text-[var(--gold)]" />
              <span>Data Privacy Guaranteed</span>
            </div>
            <p className="leading-snug">
              Your company context is processed securely and never shared with third parties.
            </p>
          </div>
        </>
      ) : (
        /* Normal User Info Panel */
        <div className="space-y-4">
          <div className="p-4 bg-[var(--cream)] border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[var(--ink)]">
              <BookOpen className="w-4 h-4 text-[var(--gold)]" />
              <span>Knowledge & Regulations Mode</span>
            </div>
            <p className="text-[#5a6e5c] leading-relaxed">
              You are using general educational mode. The AI can answer questions regarding ESPR, CSRD, DPP, GOTS, OEKO-TEX, and textile sustainability standards.
            </p>
          </div>

          <div className="p-4 bg-white border border-[var(--gold)]/30 rounded-[var(--r-lg)] space-y-2 text-xs shadow-xs">
            <span className="font-semibold text-[var(--ink)] block">
              Want Company-Specific AI Guidance?
            </span>
            <p className="text-[#5a6e5c] leading-relaxed">
              Log in with a COMPANY account to connect your assessment scores, 90-day action plan, LCA reports, and product passports.
            </p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Context Sidebar */}
      <div className="hidden lg:block w-72 shrink-0 h-full">
        {content}
      </div>

      {/* Mobile / Tablet Collapsible Overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-80 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-right duration-200">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
