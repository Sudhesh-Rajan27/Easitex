/**
 * VoicePlayer — EasiTex AI Assistant
 *
 * Renders a "🔊 Listen" button on each AI message.
 * On click: calls voiceService.synthesizeSpeech(text) and plays the result.
 *
 * Behaviour:
 *  - Does NOT autoplay (user must click)
 *  - Shows Play / Pause / Stop / Replay controls once audio loads
 *  - Shows stub notice when VOICE_PROVIDER=stub is active
 *  - Shows friendly error on failure
 *  - Cleans up blob URL on unmount to prevent memory leaks
 */
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Volume2,
  VolumeX,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";
import { voiceService } from "../../services/voiceService";

interface VoicePlayerProps {
  /** Plain-text (or markdown) content of the AI message to synthesize */
  text: string;
}

type PlayerState =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "stopped"
  | "stub"
  | "error";

export const VoicePlayer: React.FC<VoicePlayerProps> = ({ text }) => {
  const [state, setState] = useState<PlayerState>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stubNote, setStubNote] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Clean up blob URL on unmount
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        voiceService.revokeAudioUrl(audioUrlRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleListen = useCallback(() => {
    if (state === "playing") {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setState("idle");
      return;
    }

    setErrorMsg(null);
    setStubNote(null);

    // Clean plain text for speech (strip markdown headers, bold, links, asterisks)
    const cleanText = text
      .replace(/#{1,6}\s+/g, "")
      .replace(/\*{1,3}([^*]+)\*{1,3}/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/`{1,3}[^`]*`{1,3}/g, "")
      .replace(/[-*•]\s+/g, "")
      .trim();

    speakWithBrowserSpeech(cleanText);
  }, [text, state]);

  const speakWithBrowserSpeech = (cleanText: string) => {
    if (!("speechSynthesis" in window)) {
      setState("error");
      setErrorMsg("Text-to-speech is not supported by your browser.");
      return;
    }

    window.speechSynthesis.cancel(); // Cancel any existing speech

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = "en-US";

    utterance.onstart = () => setState("playing");
    utterance.onpause = () => setState("paused");
    utterance.onresume = () => setState("playing");
    utterance.onend = () => {
      setState("stopped");
    };
    utterance.onerror = (e) => {
      if (e.error !== "interrupted" && e.error !== "canceled") {
        setState("error");
        setErrorMsg("Voice playback error.");
      } else {
        setState("stopped");
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleStop = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setState("stopped");
  };

  const handleDismissStub = () => {
    setState("idle");
    setStubNote(null);
  };

  const handleDismissError = () => {
    setState("idle");
    setErrorMsg(null);
  };

  // ── Stub notice ────────────────────────────────────────────────────────────
  if (state === "stub" && stubNote) {
    return (
      <div className="flex items-start gap-2 mt-2 p-2.5 rounded-[var(--r)] bg-amber-50 border border-amber-200 text-xs text-amber-800 animate-in fade-in duration-150">
        <VolumeX className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
        <span className="flex-1 leading-snug">{stubNote}</span>
        <button
          onClick={handleDismissStub}
          className="shrink-0 text-amber-600 hover:text-amber-900 cursor-pointer"
          aria-label="Dismiss"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    );
  }

  // ── Error notice ───────────────────────────────────────────────────────────
  if (state === "error" && errorMsg) {
    return (
      <div className="flex items-center gap-2 mt-2 p-2 rounded-[var(--r)] bg-rose-50 border border-rose-200 text-xs text-rose-800 animate-in fade-in duration-150">
        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
        <span className="flex-1">{errorMsg}</span>
        <button
          onClick={handleDismissError}
          className="shrink-0 text-rose-600 hover:text-rose-900 cursor-pointer"
          aria-label="Dismiss"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    );
  }

  // ── Playback controls (Simple Listen / Stop toggle) ────────────────────────
  if (state === "playing" || state === "paused") {
    return (
      <button
        onClick={handleStop}
        className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-[var(--r)] bg-rose-50 border border-rose-200 text-xs text-rose-700 hover:bg-rose-100 transition-all cursor-pointer font-medium animate-in fade-in duration-150"
        aria-label="Stop listening"
        title="Stop voice playback"
      >
        <VolumeX className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
        <span>Stop</span>
      </button>
    );
  }

  // ── Loading state ──────────────────────────────────────────────────────────
  if (state === "loading") {
    return (
      <button
        disabled
        className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-[var(--r)] bg-[var(--cream)] border border-[var(--border-dk)] text-xs text-[#5a6e5c] opacity-70 cursor-not-allowed"
        aria-label="Loading audio..."
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--gold)]" />
        <span>Preparing audio...</span>
      </button>
    );
  }

  // ── Idle — "Listen" button ─────────────────────────────────────────────────
  return (
    <button
      onClick={handleListen}
      className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-[var(--r)] bg-[var(--cream)] border border-[var(--border-dk)] hover:border-[var(--gold)] hover:bg-[rgba(201,168,76,0.08)] text-xs text-[#5a6e5c] hover:text-[var(--ink)] transition-all duration-150 cursor-pointer group"
      aria-label="Listen to this response"
      title="Listen to AI response"
    >
      <Volume2 className="w-3.5 h-3.5 text-[var(--gold)] group-hover:scale-110 transition-transform" />
      <span>Listen</span>
    </button>
  );
};
