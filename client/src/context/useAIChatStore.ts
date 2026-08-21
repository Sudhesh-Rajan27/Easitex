import { create } from "zustand";
import { aiChatService } from "../services/aiChatService";
import type { ChatMessage, ConversationSummary } from "../services/aiChatService";

interface AIChatState {
  messages: ChatMessage[];
  conversationId: string | null;
  conversations: ConversationSummary[];
  suggestions: string[];
  isLoading: boolean;
  isTranscribing: boolean;
  isSuggestionsLoading: boolean;
  isConversationsLoading: boolean;
  voiceResponseEnabled: boolean;
  error: string | null;
  feedbackState: Record<string, "helpful" | "unhelpful">;
  /** Whether conversations have been fetched from backend at least once */
  conversationsFetched: boolean;

  // Actions
  sendMessage: (text: string) => Promise<void>;
  sendVoiceMessage: (audioBlob: Blob) => Promise<void>;
  toggleVoiceResponse: () => void;
  regenerateLastMessage: () => Promise<void>;
  startNewConversation: () => void;
  loadConversationHistory: (convId: string) => Promise<void>;
  deleteConversation: (convId: string) => Promise<void>;
  fetchConversations: () => Promise<void>;
  fetchSuggestions: () => Promise<void>;
  setFeedback: (messageId: string, type: "helpful" | "unhelpful") => void;
  clearError: () => void;
}

export const useAIChatStore = create<AIChatState>((set, get) => ({
  messages: [],
  conversationId: null,
  conversations: [],
  suggestions: [],
  isLoading: false,
  isTranscribing: false,
  isSuggestionsLoading: false,
  isConversationsLoading: false,
  voiceResponseEnabled: false,
  conversationsFetched: false,
  error: null,
  feedbackState: {},

  toggleVoiceResponse: () => {
    set((state) => ({ voiceResponseEnabled: !state.voiceResponseEnabled }));
  },

  sendMessage: async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    set({ error: null });

    const currentConvId = get().conversationId;
    const userMsgId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const loadingMsgId = `assistant-loading-${Date.now()}`;
    const loadingMsg: ChatMessage = {
      id: loadingMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date().toISOString(),
      isLoading: true,
    };

    // Optimistically add user message and loading placeholder
    set((state) => ({
      messages: [...state.messages, userMsg, loadingMsg],
      isLoading: true,
    }));

    try {
      const response = await aiChatService.sendMessage({
        message: trimmed,
        conversationId: currentConvId || undefined,
        inputType: "text",
        voiceResponse: get().voiceResponseEnabled,
      });

      const newConvId = response.conversationId;
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.answer,
        timestamp: new Date().toISOString(),
        sources: response.sources,
        agent: response.agent,
        intent: response.intent,
        audioUrl: response.audioUrl,
        voiceAvailable: response.voiceAvailable,
      };

      set((state) => {
        const updatedMessages = state.messages
          .filter((m) => m.id !== loadingMsgId)
          .concat(assistantMsg);

        const firstUserText =
          state.messages.find((m) => m.role === "user")?.content || trimmed;
        const shortTitle =
          firstUserText.length > 40
            ? firstUserText.slice(0, 40) + "..."
            : firstUserText;

        const existingIdx = state.conversations.findIndex(
          (c) => c.conversationId === newConvId
        );
        let updatedConvs = [...state.conversations];

        const summary: ConversationSummary = {
          conversationId: newConvId,
          title: shortTitle,
          lastMessage: response.answer.slice(0, 70) + "...",
          messageCount: updatedMessages.length,
          lastTimestamp: new Date().toISOString(),
        };

        if (existingIdx >= 0) {
          updatedConvs[existingIdx] = summary;
        } else {
          updatedConvs = [summary, ...updatedConvs];
        }

        return {
          messages: updatedMessages,
          conversationId: newConvId,
          conversations: updatedConvs,
          isLoading: false,
        };
      });
    } catch (err: any) {
      let errorMsg = "EasiTex AI is temporarily unavailable. Please try again.";
      if (err.response?.data?.message) errorMsg = err.response.data.message;

      set((state) => ({
        messages: state.messages.filter((m) => m.id !== loadingMsgId),
        isLoading: false,
        error: errorMsg,
      }));
    }
  },

  sendVoiceMessage: async (audioBlob: Blob) => {
    set({ error: null, isTranscribing: true, isLoading: true });

    const currentConvId = get().conversationId;
    const loadingMsgId = `assistant-loading-${Date.now()}`;
    const loadingMsg: ChatMessage = {
      id: loadingMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date().toISOString(),
      isLoading: true,
    };

    set((state) => ({
      messages: [...state.messages, loadingMsg],
    }));

    try {
      const response = await aiChatService.sendVoiceMessage(
        audioBlob,
        currentConvId || undefined,
        get().voiceResponseEnabled
      );

      const transcriptText = response.transcript || "Voice input";
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: transcriptText,
        timestamp: new Date().toISOString(),
        transcript: transcriptText,
      };

      const newConvId = response.conversationId;
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.answer,
        timestamp: new Date().toISOString(),
        sources: response.sources,
        agent: response.agent,
        intent: response.intent,
        audioUrl: response.audioUrl,
        voiceAvailable: response.voiceAvailable,
      };

      set((state) => {
        const messagesWithoutLoading = state.messages.filter((m) => m.id !== loadingMsgId);
        const updatedMessages = [...messagesWithoutLoading, userMsg, assistantMsg];

        const shortTitle =
          transcriptText.length > 40
            ? transcriptText.slice(0, 40) + "..."
            : transcriptText;

        const existingIdx = state.conversations.findIndex(
          (c) => c.conversationId === newConvId
        );
        let updatedConvs = [...state.conversations];

        const summary: ConversationSummary = {
          conversationId: newConvId,
          title: shortTitle,
          lastMessage: response.answer.slice(0, 70) + "...",
          messageCount: updatedMessages.length,
          lastTimestamp: new Date().toISOString(),
        };

        if (existingIdx >= 0) {
          updatedConvs[existingIdx] = summary;
        } else {
          updatedConvs = [summary, ...updatedConvs];
        }

        return {
          messages: updatedMessages,
          conversationId: newConvId,
          conversations: updatedConvs,
          isLoading: false,
          isTranscribing: false,
        };
      });
    } catch (err: any) {
      set((state) => ({
        messages: state.messages.filter((m) => m.id !== loadingMsgId),
        isLoading: false,
        isTranscribing: false,
        error: err.message || "Failed to process voice input.",
      }));
    }
  },

  regenerateLastMessage: async () => {
    const { messages, sendMessage } = get();
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUserMsg) return;

    set((state) => {
      const lastIndex = state.messages.map((m) => m.role).lastIndexOf("assistant");
      if (lastIndex >= 0) {
        return { messages: state.messages.slice(0, lastIndex) };
      }
      return state;
    });

    await sendMessage(lastUserMsg.content);
  },

  startNewConversation: () => {
    set({
      messages: [],
      conversationId: null,
      error: null,
    });
  },

  loadConversationHistory: async (convId: string) => {
    set({ isLoading: true, error: null, conversationId: convId });
    try {
      const history = await aiChatService.getHistory(convId);
      set({ messages: history, isLoading: false });
    } catch {
      set({
        error: "Failed to load conversation history.",
        isLoading: false,
      });
    }
  },

  deleteConversation: async (convId: string) => {
    try {
      await aiChatService.deleteHistory(convId);
      set((state) => ({
        conversations: state.conversations.filter(
          (c) => c.conversationId !== convId
        ),
        messages:
          state.conversationId === convId ? [] : state.messages,
        conversationId:
          state.conversationId === convId ? null : state.conversationId,
      }));
    } catch {
      set({ error: "Failed to delete conversation." });
    }
  },

  fetchConversations: async () => {
    if (get().isConversationsLoading) return;
    set({ isConversationsLoading: true });
    try {
      const list = await aiChatService.getConversations();
      set({
        conversations: list,
        isConversationsLoading: false,
        conversationsFetched: true,
      });
    } catch {
      set({ isConversationsLoading: false, conversationsFetched: true });
    }
  },

  fetchSuggestions: async () => {
    set({ isSuggestionsLoading: true });
    try {
      const list = await aiChatService.getSuggestions();
      set({ suggestions: list, isSuggestionsLoading: false });
    } catch {
      set({ suggestions: [], isSuggestionsLoading: false });
    }
  },

  setFeedback: (messageId: string, type: "helpful" | "unhelpful") => {
    set((state) => ({
      feedbackState: {
        ...state.feedbackState,
        [messageId]: type,
      },
    }));
  },

  clearError: () => set({ error: null }),
}));

export type { ConversationSummary };
