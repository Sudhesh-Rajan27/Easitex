import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ChatMessage } from "../../services/aiChatService";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { VoicePlayer } from "./VoicePlayer";
import {
  Bot,
  User,
  Copy,
  Check,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  Scale,
  FileText,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
  ShieldCheck,
  ListTodo,
  Leaf,
  QrCode,
  ArrowRight,
  Link2,
  Building2,
  FileQuestion,
  Lightbulb,
} from "lucide-react";
import { useAIChatStore } from "../../context/useAIChatStore";

interface ChatMessageItemProps {
  message: ChatMessage;
  isLast?: boolean;
}

const SOURCE_TYPE_CONFIG: Record<
  string,
  { icon: React.ElementType; label: string; color: string; bg: string }
> = {
  regulation: { icon: Scale, label: "OFFICIAL REGULATION", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  regulations: { icon: Scale, label: "OFFICIAL REGULATION", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  knowledge: { icon: BookOpen, label: "EASITEX INSIGHT", color: "text-[var(--gold)]", bg: "bg-[var(--cream)] border-[var(--border-dk)]" },
  insight: { icon: BookOpen, label: "EASITEX INSIGHT", color: "text-[var(--gold)]", bg: "bg-[var(--cream)] border-[var(--border-dk)]" },
  knowledge_hub: { icon: BookOpen, label: "EASITEX INSIGHT", color: "text-[var(--gold)]", bg: "bg-[var(--cream)] border-[var(--border-dk)]" },
  company: { icon: Building2, label: "COMPANY DATA", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
  guide: { icon: Lightbulb, label: "GUIDE", color: "text-purple-700", bg: "bg-purple-50 border-purple-200" },
  faq: { icon: FileQuestion, label: "FAQ", color: "text-teal-700", bg: "bg-teal-50 border-teal-200" },
};

const getSourceConfig = (source: { collection?: string; type?: string; sourceType?: string }) => {
  const key = source.sourceType || source.type || source.collection || "";
  return (
    SOURCE_TYPE_CONFIG[key.toLowerCase()] || {
      icon: FileText,
      label: "SOURCE",
      color: "text-[var(--sage)]",
      bg: "bg-gray-50 border-gray-200",
    }
  );
};

// ── Contextual action button definitions ──────────────────────────────────────

interface ContextAction {
  label: string;
  icon: React.ElementType;
  route: string;
}

const INTENT_ACTIONS: Record<string, ContextAction[]> = {
  ComplianceAgent: [
    {
      label: "View Compliance",
      icon: ShieldCheck,
      route: "/compliance-dashboard",
    },
    { label: "Open Action Plan", icon: ListTodo, route: "/action-plan" },
    {
      label: "View Regulations",
      icon: Scale,
      route: "/regulations",
    },
  ],
  ActionPlanAgent: [
    { label: "Open Action Plan", icon: ListTodo, route: "/action-plan" },
    {
      label: "View Compliance",
      icon: ShieldCheck,
      route: "/compliance-dashboard",
    },
  ],
  LCAAgent: [
    { label: "View LCA", icon: Leaf, route: "/lca-calculator" },
    {
      label: "View Compliance",
      icon: ShieldCheck,
      route: "/compliance-dashboard",
    },
  ],
  PassportAgent: [
    { label: "Open DPP", icon: QrCode, route: "/dpp" },
    { label: "View LCA", icon: Leaf, route: "/lca-calculator" },
  ],
  RegulationAgent: [
    { label: "View Regulations", icon: Scale, route: "/regulations" },
    {
      label: "EasiTex Insights",
      icon: BookOpen,
      route: "/knowledge-hub",
    },
  ],
  KnowledgeAgent: [
    {
      label: "Browse Insights",
      icon: BookOpen,
      route: "/knowledge-hub",
    },
    { label: "View Regulations", icon: Scale, route: "/regulations" },
  ],
};

// ── Component ─────────────────────────────────────────────────────────────────

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  isLast = false,
}) => {
  const { regenerateLastMessage, setFeedback, feedbackState, isLoading } =
    useAIChatStore();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [showSources, setShowSources] = useState(false);

  const isUser = message.role === "user";
  const userFeedback = feedbackState[message.id];
  const contextActions = message.intent
    ? INTENT_ACTIONS[message.intent] || []
    : [];

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTimestamp = (ts: string) => {
    try {
      return new Date(ts).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  // ── Loading placeholder ───────────────────────────────────────────────────
  if (message.isLoading) {
    return (
      <div className="flex gap-3 p-4 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] shadow-xs animate-pulse">
        <div className="w-8 h-8 rounded-full bg-[var(--gold)]/20 text-[var(--gold)] flex items-center justify-center shrink-0 mt-0.5">
          <Bot className="w-5 h-5 animate-spin" />
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-xs text-[var(--ink)]">
              EasiTex AI
            </span>
            <span className="text-[10px] text-[#5a6e5c] italic">
              Analyzing your question…
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[var(--sage)]">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Consulting knowledge base and regulations…</span>
          </div>
          <div className="space-y-1.5 mt-2">
            <div className="h-3 bg-[var(--border-dk)] rounded w-3/4 animate-pulse" />
            <div className="h-3 bg-[var(--border-dk)] rounded w-full animate-pulse" />
            <div className="h-3 bg-[var(--border-dk)] rounded w-5/6 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // ── User message ──────────────────────────────────────────────────────────
  if (isUser) {
    return (
      <div className="flex justify-end my-3" role="listitem" aria-label="Your message">
        <div className="flex gap-3 max-w-[85%] sm:max-w-[75%]">
          <div className="flex flex-col items-end">
            <div className="bg-[var(--ink)] text-white px-4 py-3 rounded-2xl rounded-tr-xs shadow-xs text-sm leading-relaxed font-sans-ui">
              {message.content}
            </div>
            <span className="text-[10px] text-[#5a6e5c] mt-1 px-1">
              {formatTimestamp(message.timestamp)}
            </span>
          </div>
          <div
            className="w-8 h-8 rounded-full bg-[var(--sage-lt)]/30 text-[var(--ink)] flex items-center justify-center shrink-0 mt-0.5 border border-[var(--border-dk)]"
            aria-hidden="true"
          >
            <User className="w-4 h-4" />
          </div>
        </div>
      </div>
    );
  }

  // ── AI assistant message ──────────────────────────────────────────────────
  return (
    <div
      className="flex gap-3 my-3"
      role="listitem"
      aria-label="EasiTex AI response"
    >
      {/* Avatar */}
      <div
        className="w-8 h-8 rounded-full bg-[var(--ink)] text-[var(--gold)] flex items-center justify-center shrink-0 mt-0.5 shadow-xs border border-[var(--gold)]/30"
        aria-hidden="true"
      >
        <Sparkles className="w-4 h-4" />
      </div>

      {/* Message Card */}
      <div className="flex-1 max-w-[92%] bg-white border border-[var(--border-dk)] rounded-2xl rounded-tl-xs p-4 sm:p-5 shadow-xs">

        {/* Header row: name + agent/intent badges + timestamp */}
        <div className="flex items-center justify-between mb-3 border-b border-[var(--border-dk)] pb-2 gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-xs text-[var(--ink)] font-sans-ui">
              EasiTex AI
            </span>
            {message.agent && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[rgba(201,168,76,0.15)] text-[var(--ink-mid)] border border-[var(--gold)]/30">
                {message.agent}
              </span>
            )}
            {message.intent && message.intent !== message.agent && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--cream)] text-[#5a6e5c] border border-[var(--border-dk)]">
                {message.intent.replace("Agent", "")}
              </span>
            )}
          </div>
          <span className="text-[10px] text-[#5a6e5c] shrink-0">
            {formatTimestamp(message.timestamp)}
          </span>
        </div>

        {/* Markdown content */}
        <MarkdownRenderer content={message.content} />

        {/* Voice Player — "Listen" button */}
        {message.content && message.content.length > 0 && (
          <VoicePlayer text={message.content} />
        )}

        {/* Source Citations */}
        {message.sources && message.sources.length > 0 && (
          <div className="mt-4 pt-3 border-t border-[var(--border-dk)]">
            <button
              onClick={() => setShowSources(!showSources)}
              className="flex items-center gap-1.5 text-xs text-[#5a6e5c] hover:text-[var(--ink)] font-medium transition-colors cursor-pointer"
              aria-expanded={showSources}
              aria-controls={`sources-${message.id}`}
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--sage)]" />
              <span>Sources ({message.sources.length})</span>
              {showSources ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showSources && (
              <div
                id={`sources-${message.id}`}
                className="mt-2.5 flex flex-wrap gap-2 animate-in fade-in duration-150"
              >
                {message.sources.map((src, i) => {
                  const cfg = getSourceConfig(src);
                  const Icon = cfg.icon;
                  const hasUrl = Boolean(src.url);

                  const inner = (
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--r)] ${cfg.bg} text-xs text-[#3a4d3d] hover:border-[var(--gold)] transition-colors`}>
                      <Icon className={`w-3 h-3 ${cfg.color} shrink-0`} />
                      <span className="font-medium truncate max-w-[180px]">
                        {src.title}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider font-bold ml-0.5">
                        [{cfg.label}]
                      </span>
                      {hasUrl && (
                        <Link2 className="w-2.5 h-2.5 text-[var(--sage)] shrink-0" />
                      )}
                    </div>
                  );

                  return hasUrl ? (
                    <a
                      key={i}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Open ${src.title}`}
                    >
                      {inner}
                    </a>
                  ) : (
                    <div key={i}>{inner}</div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Contextual Action Buttons */}
        {contextActions.length > 0 && (
          <div className="mt-4 pt-3 border-t border-[var(--border-dk)]">
            <p className="text-[10px] font-semibold text-[#5a6e5c] uppercase tracking-wider mb-2">
              Open in EasiTex
            </p>
            <div className="flex flex-wrap gap-2">
              {contextActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.route}
                    onClick={() => navigate(action.route)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--r)] bg-white border border-[var(--border-dk)] hover:border-[var(--gold)] hover:bg-[rgba(201,168,76,0.08)] text-xs text-[var(--ink)] font-medium transition-all cursor-pointer group"
                  >
                    <Icon className="w-3.5 h-3.5 text-[var(--sage)] group-hover:text-[var(--gold)] transition-colors" />
                    <span>{action.label}</span>
                    <ArrowRight className="w-3 h-3 text-[#5a6e5c] group-hover:translate-x-0.5 transition-transform" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom action row: Copy, Regenerate, Feedback */}
        <div className="mt-4 pt-2 flex items-center justify-between text-xs border-t border-dashed border-[var(--border-dk)]">
          <div className="flex items-center gap-1">
            {/* Copy */}
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2 py-1 text-[#5a6e5c] hover:text-[var(--ink)] hover:bg-[var(--cream)] rounded transition-colors cursor-pointer"
              title="Copy answer"
              aria-label="Copy answer to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600 font-medium">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            {/* Regenerate (only on last message) */}
            {isLast && !isLoading && (
              <button
                onClick={regenerateLastMessage}
                className="inline-flex items-center gap-1 px-2 py-1 text-[#5a6e5c] hover:text-[var(--ink)] hover:bg-[var(--cream)] rounded transition-colors cursor-pointer"
                title="Regenerate response"
                aria-label="Regenerate AI response"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Regenerate</span>
              </button>
            )}
          </div>

          {/* Helpful / Not helpful */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-[#5a6e5c] mr-1">
              Was this helpful?
            </span>
            <button
              onClick={() => setFeedback(message.id, "helpful")}
              className={`p-1 rounded transition-colors cursor-pointer ${
                userFeedback === "helpful"
                  ? "bg-emerald-100 text-emerald-700"
                  : "text-[#5a6e5c] hover:text-emerald-600 hover:bg-[var(--cream)]"
              }`}
              title="Helpful"
              aria-label="Mark as helpful"
              aria-pressed={userFeedback === "helpful"}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setFeedback(message.id, "unhelpful")}
              className={`p-1 rounded transition-colors cursor-pointer ${
                userFeedback === "unhelpful"
                  ? "bg-rose-100 text-rose-700"
                  : "text-[#5a6e5c] hover:text-rose-600 hover:bg-[var(--cream)]"
              }`}
              title="Not helpful"
              aria-label="Mark as not helpful"
              aria-pressed={userFeedback === "unhelpful"}
            >
              <ThumbsDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
