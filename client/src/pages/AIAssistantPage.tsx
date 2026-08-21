import React, { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAIChatStore } from "../context/useAIChatStore";
import { ConversationSidebar } from "../components/ai/ConversationSidebar";
import { ChatMessageItem } from "../components/ai/ChatMessageItem";
import { ChatInput } from "../components/ai/ChatInput";
import { SuggestedQuestions } from "../components/ai/SuggestedQuestions";
import { History, Plus, PanelLeft } from "lucide-react";
import { Button } from "../components/ui/Button";

export const AIAssistantPage: React.FC = () => {
  const { messages, sendMessage, startNewConversation, fetchConversations, conversationsFetched } = useAIChatStore();
  const location = useLocation();

  const [desktopHistoryOpen, setDesktopHistoryOpen] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load persisted conversations from backend on first mount
  useEffect(() => {
    if (!conversationsFetched) {
      fetchConversations();
    }
  }, [fetchConversations, conversationsFetched]);

  // Check for initial message passed from other pages (e.g. Knowledge Hub details or URL query params)
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const queryPrompt = searchParams.get("prompt");
    const initialMsg = location.state?.initialMessage || queryPrompt;
    if (initialMsg) {
      sendMessage(initialMsg);
      // Clean up state & URL query params immediately so it doesn't re-trigger
      window.history.replaceState({}, document.title, location.pathname);
    }
  }, [location.state, location.search, location.pathname, sendMessage]);

  // Auto-scroll to bottom of conversation
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--cream)] rounded-[var(--r-lg)] border border-[var(--border-dk)] shadow-sm animate-in fade-in duration-200">
      {/* Left: Conversation History Sidebar */}
      <ConversationSidebar
        isOpenDesktop={desktopHistoryOpen}
        isOpenMobile={mobileHistoryOpen}
        onCloseMobile={() => setMobileHistoryOpen(false)}
      />

      {/* Center & Main Active Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-gradient-to-br from-[var(--cream)] via-white to-[var(--parchment)]/30 overflow-hidden relative">
        {/* Top Floating Controls Bar */}
        <div className="px-4 py-2 bg-white/90 backdrop-blur-md border-b border-[var(--border-dk)] flex items-center justify-between shrink-0 z-10 shadow-2xs">
          <div className="flex items-center gap-2">
            {/* Mobile History Toggle */}
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              className="md:hidden p-2 text-[#5a6e5c] hover:text-[var(--ink)] hover:bg-[var(--cream)] rounded-[var(--r)] border border-[var(--border-dk)] cursor-pointer"
              title="Chat History"
            >
              <History className="w-4 h-4" />
            </button>

            {/* Desktop History Open/Close Toggle */}
            <button
              type="button"
              onClick={() => setDesktopHistoryOpen(!desktopHistoryOpen)}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#5a6e5c] hover:text-[var(--ink)] hover:bg-[var(--cream)] rounded-[var(--r)] border border-[var(--border-dk)] transition-all cursor-pointer font-medium"
              title={desktopHistoryOpen ? "Collapse Chat History" : "Open Chat History"}
            >
              <PanelLeft className="w-4 h-4 text-[var(--gold)]" />
              <span>{desktopHistoryOpen ? "Hide History" : "Chat History"}</span>
            </button>
          </div>

          {messages.length > 0 && (
            <div className="ml-auto">
              <Button
                variant="secondary"
                onClick={startNewConversation}
                className="!py-1.5 !px-3 text-xs bg-white border-[var(--border-dk)] text-[var(--ink)] hover:bg-[var(--cream)]"
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                New Chat
              </Button>
            </div>
          )}
        </div>

        {/* Active Conversation or Welcome Suggested View */}
        {messages.length === 0 ? (
          <div className="flex-1 overflow-y-auto">
            <SuggestedQuestions />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((msg, index) => (
                <ChatMessageItem
                  key={msg.id || index}
                  message={msg}
                  isLast={index === messages.length - 1}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        {/* Bottom Chat Composer Container - Always visible & docked at bottom home position */}
        <div className="w-full bg-white border-t border-[var(--border-dk)] shadow-md shrink-0 sticky bottom-0 z-20">
          <div className="max-w-3xl mx-auto">
            <ChatInput />
          </div>
        </div>
      </div>
    </div>
  );
};
