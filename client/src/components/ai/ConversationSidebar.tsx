import React from "react";
import { useAIChatStore } from "../../context/useAIChatStore";
import { Plus, MessageSquare, Trash2, Clock, X } from "lucide-react";
import { Button } from "../ui/Button";

interface ConversationSidebarProps {
  isOpenDesktop?: boolean;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const ConversationSidebar: React.FC<ConversationSidebarProps> = ({
  isOpenDesktop = true,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const {
    conversations,
    conversationId,
    startNewConversation,
    loadConversationHistory,
    deleteConversation,
    isLoading,
    isConversationsLoading,
  } = useAIChatStore();

  const [searchQuery, setSearchQuery] = React.useState("");

  const handleSelectConv = (id: string) => {
    if (id === conversationId) return;
    loadConversationHistory(id);
    if (onCloseMobile) onCloseMobile();
  };

  const handleNewConv = () => {
    startNewConversation();
    if (onCloseMobile) onCloseMobile();
  };

  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (c.title && c.title.toLowerCase().includes(q)) ||
      (c.lastMessage && c.lastMessage.toLowerCase().includes(q))
    );
  });

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-[var(--border-dk)] w-full">
      {/* Sidebar Header & Action */}
      <div className="p-3.5 border-b border-[var(--border-dk)] bg-[var(--cream)]/60 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--ink)] font-semibold text-xs uppercase tracking-wider font-sans-ui">
            <Clock className="w-3.5 h-3.5 text-[var(--gold)]" />
            <span>Chat History ({conversations.length})</span>
          </div>

          {/* Mobile Close Button */}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="md:hidden p-1 text-[#5a6e5c] hover:text-[var(--ink)] cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <Button
          variant="primary"
          onClick={handleNewConv}
          className="w-full justify-center text-xs !py-2 bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)] font-semibold shadow-2xs"
          icon={<Plus className="w-3.5 h-3.5" />}
        >
          New Conversation
        </Button>

        {/* Search Input Filter */}
        {conversations.length > 2 && (
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search past chats..."
            className="w-full px-2.5 py-1.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--gold)] placeholder:text-[#8a9e8c]"
          />
        )}
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {isConversationsLoading ? (
          // Skeleton while loading from backend
          <div className="space-y-2 p-1" aria-label="Loading conversations">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="flex items-start gap-2.5 p-3 rounded-[var(--r-lg)] bg-[var(--cream)]/60 animate-pulse"
              >
                <div className="w-4 h-4 rounded bg-[var(--border-dk)] shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-[var(--border-dk)] rounded w-4/5" />
                  <div className="h-2.5 bg-[var(--border-dk)] rounded w-3/5" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#5a6e5c]">
            <MessageSquare className="w-7 h-7 mx-auto text-[var(--sage)]/40 mb-2" />
            <p className="font-semibold text-[var(--ink)] mb-1">
              {searchQuery ? "No matching chats" : "No previous chats"}
            </p>
            <p className="text-[11px] text-[#8a9e8c]">
              {searchQuery ? "Try a different search term." : "Your AI conversations will appear here."}
            </p>
          </div>
        ) : (
          filteredConversations.map((c) => {
            const isActive = c.conversationId === conversationId;
            return (
              <div
                key={c.conversationId}
                onClick={() => handleSelectConv(c.conversationId)}
                className={`group relative flex items-start gap-2.5 p-3 rounded-[var(--r-lg)] cursor-pointer transition-all duration-150 border ${
                  isActive
                    ? "bg-[rgba(201,168,76,0.12)] border-[var(--gold)] text-[var(--ink)] shadow-2xs border-l-4 border-l-[var(--gold)]"
                    : "bg-white border-[var(--border-dk)]/70 hover:border-[var(--gold)]/50 hover:bg-[var(--cream)]/60 text-[#4a5c4c]"
                }`}
              >
                <MessageSquare
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isActive ? "text-[var(--gold)]" : "text-[#8a9e8c] group-hover:text-[var(--ink)]"
                  }`}
                />
                <div className="flex-1 min-w-0 pr-5">
                  <p className="text-xs font-semibold truncate leading-tight text-[var(--ink)]">
                    {c.title || "Conversation"}
                  </p>
                  <p className="text-[11px] text-[#5a6e5c] truncate mt-1 leading-snug">
                    {c.lastMessage}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConversation(c.conversationId);
                  }}
                  disabled={isLoading}
                  className="opacity-0 group-hover:opacity-100 p-1 text-[#5a6e5c] hover:text-rose-600 transition-all absolute right-2 top-2.5 rounded hover:bg-rose-50 cursor-pointer"
                  title="Delete conversation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible / Expandable Sidebar */}
      <div
        className={`hidden md:block shrink-0 h-full transition-all duration-300 ${
          isOpenDesktop ? "w-64 lg:w-72 border-r border-[var(--border-dk)]" : "w-0 overflow-hidden border-none"
        }`}
      >
        {content}
      </div>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-80 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
