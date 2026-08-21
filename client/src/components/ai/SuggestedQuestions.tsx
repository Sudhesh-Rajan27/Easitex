import React from "react";
import { useAuthStore } from "../../context/useAuthStore";
import { useAIChatStore } from "../../context/useAIChatStore";
import {
  Sparkles,
  ShieldCheck,
  Scale,
  Leaf,
  QrCode,
  ListTodo,
  BookOpen,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export const SuggestedQuestions: React.FC = () => {
  const { user } = useAuthStore();
  const { sendMessage, isLoading } = useAIChatStore();

  const isCompany = user?.role === "COMPANY" || user?.role === "ADMIN";

  const categories = [
    {
      title: "Compliance",
      desc: "Scores, gaps & checklist requirements",
      icon: ShieldCheck,
      prompt: isCompany
        ? "Explain my overall compliance score and key areas for improvement."
        : "How does compliance assessment work in EasiTex?",
      color: "text-amber-700 bg-amber-50 border-amber-200",
    },
    {
      title: "Regulations",
      desc: "EU ESPR, CSRD, GOTS & OEKO-TEX laws",
      icon: Scale,
      prompt: "What are the main requirements under EU ESPR for textiles?",
      color: "text-blue-700 bg-blue-50 border-blue-200",
    },
    {
      title: "Sustainability",
      desc: "ESG, circularity & supply chain ethics",
      icon: BookOpen,
      prompt: "Explain the circular economy concept for textile products.",
      color: "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
    {
      title: "LCA Calculator",
      desc: "ISO 14040 carbon, water & energy impact",
      icon: Leaf,
      prompt: isCompany
        ? "Explain my latest LCA carbon footprint and impact score."
        : "How is carbon footprint calculated following ISO 14040?",
      color: "text-teal-700 bg-teal-50 border-teal-200",
    },
    {
      title: "Digital Passport",
      desc: "DPP batch traceability & QR verification",
      icon: QrCode,
      prompt: isCompany
        ? "Summarize my Digital Product Passport and batch information."
        : "What data must a Digital Product Passport include?",
      color: "text-purple-700 bg-purple-50 border-purple-200",
    },
    {
      title: "Action Plan",
      desc: "90-day roadmap tasks & milestones",
      icon: ListTodo,
      prompt: isCompany
        ? "What are my pending action plan tasks for this week?"
        : "How does the 90-day compliance roadmap work?",
      color: "text-indigo-700 bg-indigo-50 border-indigo-200",
    },
  ];

  const handleCardClick = (prompt: string) => {
    if (isLoading) return;
    sendMessage(prompt);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-8 animate-in fade-in duration-200">
      {/* Welcome Banner */}
      <div className="text-center space-y-3 pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(201,168,76,0.15)] text-[var(--ink)] text-xs font-semibold border border-[var(--gold)]/30">
          <Sparkles className="w-4 h-4 text-[var(--gold)]" />
          <span>AI Intelligence Engine</span>
        </div>

        <h1 className="font-serif-display text-2xl sm:text-3xl text-[var(--ink)] tracking-tight">
          AI Compliance Assistant
        </h1>

        <p className="text-sm text-[#5a6e5c] max-w-xl mx-auto leading-relaxed">
          Get personalized guidance on sustainability, compliance, regulations, and your company's environmental performance.
        </p>

        {isCompany && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Your company data is available to the assistant.</span>
          </div>
        )}
      </div>

      {/* Category Grid */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c] font-sans-ui">
          Explore Assistant Capabilities
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div
                key={idx}
                onClick={() => handleCardClick(cat.prompt)}
                className="group p-4 bg-white border border-[var(--border-dk)] hover:border-[var(--gold)] rounded-[var(--r-lg)] shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-8 h-8 rounded-[var(--r)] flex items-center justify-center border ${cat.color}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#5a6e5c] group-hover:text-[var(--gold)] group-hover:translate-x-1 transition-all" />
                  </div>
                  <h3 className="font-semibold text-sm text-[var(--ink)] font-sans-ui">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-[#5a6e5c] leading-relaxed">
                    {cat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
