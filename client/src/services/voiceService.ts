/**
 * voiceService.ts — EasiTex AI Voice Service
 *
 * Provides two operations:
 *   transcribeAudio(blob)    → Speech-to-Text via POST /api/chat/voice/transcribe
 *   synthesizeSpeech(text)   → Text-to-Speech via POST /api/chat/voice/synthesize
 *
 * Both calls go through the Express gateway (/api/chat) which proxies to FastAPI.
 * The stub provider returns JSON; a real provider returns MP3 bytes.
 */

const token = () => localStorage.getItem("easitex_token");

const authHeaders = (): Record<string, string> => {
  const t = token();
  return t ? { Authorization: `Bearer ${t}` } : {};
};

export interface TranscribeResult {
  transcript: string;
  provider: string;
}

export interface SynthesizeResult {
  /** Audio object URL (blob:) ready for HTMLAudioElement, or null if stub */
  audioUrl: string | null;
  /** Human-readable note when stub provider is active */
  note?: string;
  provider: string;
}

export const voiceService = {
  /**
   * Transcribe audio blob → text via backend STT endpoint.
   * Falls back gracefully if backend returns an error.
   *
   * @param audioBlob  Raw audio blob from MediaRecorder (audio/webm;codecs=opus)
   * @returns Transcribed text, or throws an error with a user-friendly message.
   */
  async transcribeAudio(audioBlob: Blob): Promise<TranscribeResult> {
    const formData = new FormData();
    formData.append("audio", audioBlob, "recording.webm");

    const res = await fetch("/api/chat/voice/transcribe", {
      method: "POST",
      headers: authHeaders(),
      body: formData,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const msg =
        res.status === 401
          ? "Please sign in to use voice input."
          : res.status === 413
          ? "Recording is too long. Please keep it under 2 minutes."
          : res.status === 503
          ? "Voice transcription is currently unavailable. Please type your question."
          : body?.detail || "Voice transcription failed. Please try again.";
      throw new Error(msg);
    }

    const json = await res.json();
    return {
      transcript: json.data?.transcript || "",
      provider: json.data?.provider || "unknown",
    };
  },

  /**
   * Synthesize text → speech audio via backend TTS endpoint.
   * Returns a blob URL for direct use in HTMLAudioElement.
   * Returns null audioUrl if stub provider is active (no real TTS configured).
   *
   * @param text  Plain text to convert to speech (markdown is stripped server-side)
   * @returns SynthesizeResult with audioUrl and optional note.
   */
  async synthesizeSpeech(text: string): Promise<SynthesizeResult> {
    const res = await fetch("/api/chat/voice/synthesize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const msg =
        res.status === 401
          ? "Please sign in to use voice output."
          : res.status === 503
          ? "Voice synthesis is temporarily unavailable."
          : body?.detail || "Voice output failed. Please try again.";
      throw new Error(msg);
    }

    const contentType = res.headers.get("content-type") || "";

    // Real provider returns MP3 bytes
    if (contentType.includes("audio/")) {
      const audioBlob = await res.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      return { audioUrl, provider: "real" };
    }

    // Stub provider returns JSON
    const json = await res.json();
    return {
      audioUrl: null,
      note: json.data?.note || "Text-to-speech is not yet configured.",
      provider: json.data?.provider || "stub",
    };
  },

  /**
   * Revoke a previously created blob URL to free memory.
   * Call this when the audio element is unmounted.
   */
  revokeAudioUrl(url: string) {
    if (url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  },
};
