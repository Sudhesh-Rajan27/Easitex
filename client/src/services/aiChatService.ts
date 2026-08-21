import axios from "axios";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sources?: ChatSource[];
  agent?: string;
  /** Intent returned by the router agent — used for contextual actions */
  intent?: string;
  isLoading?: boolean;
  isError?: boolean;
  transcript?: string;
  audioUrl?: string;
  voiceAvailable?: boolean;
}

export interface ChatSource {
  title: string;
  collection: string;
  /** Optional direct URL for clickable sources */
  url?: string;
  /** Source type for visual badge: regulation | knowledge | company | guide | faq */
  sourceType?: string;
  type?: string;
}

export interface ChatSendPayload {
  message: string;
  conversationId?: string;
  inputType?: "text" | "voice";
  voiceResponse?: boolean;
}

export interface ChatResponseData {
  answer: string;
  sources: ChatSource[];
  agent: string;
  /** Intent determined by router agent */
  intent: string;
  conversationId: string;
  transcript?: string;
  audioUrl?: string;
  voiceAvailable?: boolean;
}

export interface ConversationSummary {
  conversationId: string;
  title?: string;
  lastMessage: string;
  messageCount: number;
  lastTimestamp?: string;
}

// ── Axios instance — routes through Express gateway (/api/chat) ───────────────

const token = () => localStorage.getItem("easitex_token");

const chatApi = axios.create({
  baseURL: "/api/chat",
  headers: { "Content-Type": "application/json" },
});

// Attach JWT to every request
chatApi.interceptors.request.use((config) => {
  const t = token();
  if (t && config.headers) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

// ── AI Chat Service ───────────────────────────────────────────────────────────

export const aiChatService = {
  /** Send user message → AI response (includes intent field) */
  async sendMessage(payload: ChatSendPayload): Promise<ChatResponseData> {
    const res = await chatApi.post("/", payload);
    return res.data.data;
  },

  /** Send voice recording audio blob → Speech-to-Text + AI response */
  async sendVoiceMessage(
    audioBlob: Blob,
    conversationId?: string,
    voiceResponse: boolean = false
  ): Promise<ChatResponseData> {
    const formData = new FormData();
    formData.append("audio", audioBlob, "user_recording.webm");
    if (conversationId) formData.append("conversationId", conversationId);
    if (voiceResponse) formData.append("voiceResponse", "true");

    const t = token();
    const res = await fetch("/api/chat/voice", {
      method: "POST",
      headers: t ? { Authorization: `Bearer ${t}` } : {},
      body: formData,
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.detail || errBody.message || "Voice processing failed.");
    }

    const json = await res.json();
    return json.data;
  },

  /** Synthesize text or last assistant response to speech */
  async speakResponse(conversationId: string, text?: string): Promise<string | null> {
    const t = token();
    const res = await fetch(`/api/chat/${conversationId}/speak`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(t ? { Authorization: `Bearer ${t}` } : {}),
      },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      return null;
    }

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("audio/")) {
      const audioBlob = await res.blob();
      return URL.createObjectURL(audioBlob);
    }

    return null;
  },

  /** Fetch paginated list of past conversations for the current user */
  async getConversations(limit = 30): Promise<ConversationSummary[]> {
    const res = await chatApi.get("/conversations", { params: { limit } });
    return res.data.data || [];
  },

  /** Fetch message history for a conversationId */
  async getHistory(conversationId: string): Promise<ChatMessage[]> {
    const res = await chatApi.get("/history", {
      params: { conversationId },
    });
    const rawMessages: any[] = res.data.data?.messages || [];
    return rawMessages.map((m, i) => ({
      id: `${conversationId}-${i}`,
      role: m.role as "user" | "assistant",
      content: m.message,
      timestamp: m.timestamp || new Date().toISOString(),
      sources: m.sources || [],
      agent: m.agent,
      intent: m.intent,
    }));
  },

  /** Delete conversation history */
  async deleteHistory(conversationId: string): Promise<boolean> {
    const res = await chatApi.delete(`/history/${conversationId}`);
    return res.data.success;
  },

  /** Get role-aware suggested questions */
  async getSuggestions(): Promise<string[]> {
    const res = await chatApi.get("/suggestions");
    return res.data.data?.suggestions || [];
  },
};
