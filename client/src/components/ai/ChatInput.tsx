import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  AlertCircle,
  RefreshCw,
  Mic,
  MicOff,
  Square,
} from "lucide-react";
import { useAIChatStore } from "../../context/useAIChatStore";

export const ChatInput: React.FC = () => {
  const {
    sendMessage,
    sendVoiceMessage,
    isLoading,
    isTranscribing,
    error,
    clearError,
  } = useAIChatStore();

  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ── Native MediaRecorder Voice Recording State ─────────────────────────────
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);

  // ── Auto-resize textarea ──────────────────────────────────────────────────
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        140
      )}px`;
    }
  }, [text]);

  // ── Cleanup streams on unmount ─────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  // ── Start recording using Web Speech API with MediaRecorder Fallback ──────
  const startRecording = async () => {
    setVoiceError(null);
    clearError();

    // Clean up any existing instances first
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current) {
      try { mediaRecorderRef.current.stop(); } catch {}
      mediaRecorderRef.current = null;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onstart = () => {
          setIsRecording(true);
          setRecordingSeconds(0);
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = setInterval(() => {
            setRecordingSeconds((prev) => prev + 1);
          }, 1000);
        };

        recognition.onresult = (event: any) => {
          let currentTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          if (currentTranscript.trim()) {
            setText(currentTranscript);
          }
        };

        recognition.onerror = (event: any) => {
          if (event.error === "aborted" || event.error === "no-speech") {
            return;
          }
          if (event.error === "not-allowed" || event.error === "service-not-allowed") {
            setVoiceError("Microphone access denied. Check browser permissions.");
          }
          stopRecording();
        };

        recognition.onend = () => {
          // If onend fires immediately within 300ms without user action, prevent flicker
          setIsRecording(false);
          if (timerRef.current) clearInterval(timerRef.current);
        };

        recognitionRef.current = recognition;
        recognition.start();
        return;
      } catch (err) {
        console.warn("SpeechRecognition failed, falling back to MediaRecorder", err);
      }
    }

    // Fallback to MediaRecorder audio blob sending
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setVoiceError("Voice input is not supported by your browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setRecordingSeconds(0);
        setIsRecording(false);

        // Stop stream tracks so mic icon disappears in browser tab
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }

        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        if (audioBlob.size > 0) {
          try {
            await sendVoiceMessage(audioBlob);
          } catch (err: any) {
            setVoiceError(err.message || "Failed to process voice input.");
          }
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      setIsRecording(false);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setVoiceError("Microphone access denied. Check browser permissions.");
      } else {
        setVoiceError("Could not access microphone.");
      }
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // ── Submit handler ────────────────────────────────────────────────────────
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    if (isRecording) {
      stopRecording();
    }

    sendMessage(trimmed);
    setText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-[var(--border-dk)] bg-white p-3 sm:p-4 space-y-2">
      {/* API Error Banner */}
      {error && (
        <div className="flex items-center justify-between p-3 rounded-[var(--r)] bg-rose-50 border border-rose-200 text-rose-800 text-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            onClick={clearError}
            className="text-rose-600 hover:text-rose-900 text-xs font-semibold cursor-pointer ml-2 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Voice Error Banner */}
      {voiceError && (
        <div className="flex items-center justify-between p-2.5 rounded-[var(--r)] bg-amber-50 border border-amber-200 text-amber-800 text-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <MicOff className="w-3.5 h-3.5 shrink-0 text-amber-600" />
            <span>{voiceError}</span>
          </div>
          <button
            onClick={() => setVoiceError(null)}
            className="text-amber-700 hover:underline text-[11px] font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Recording & Progression Indicator */}
      {isRecording && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-[var(--r-lg)] bg-rose-50 border border-rose-200 text-xs text-rose-800 animate-in fade-in duration-150 shadow-inner">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping shrink-0" />
            <span className="font-semibold">
              Recording Voice Input ({formatTimer(recordingSeconds)})
            </span>
          </div>
          <button
            type="button"
            onClick={stopRecording}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[11px] rounded-[var(--r)] shadow-2xs flex items-center gap-1 cursor-pointer"
          >
            <Square className="w-3 h-3 fill-white" /> Stop & Transcribe
          </button>
        </div>
      )}

      {/* Transcribing / Processing status */}
      {isTranscribing && !isRecording && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-[var(--r)] bg-sky-50 border border-sky-200 text-xs text-sky-800 animate-in fade-in duration-150">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-600" />
          <span className="font-medium">Transcribing speech & analyzing response...</span>
        </div>
      )}

      {/* Input Row */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        {/* Textarea */}
        <div className="relative flex-1 bg-[var(--cream)] border border-[var(--border-dk)] focus-within:border-[var(--gold)] focus-within:ring-2 focus-within:ring-[var(--gold)]/20 rounded-[var(--r-lg)] transition-all">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isRecording
                ? "Listening..."
                : isTranscribing
                ? "Transcribing voice..."
                : "Ask about ESPR, CSRD, LCA, DPP, or your compliance status..."
            }
            disabled={isLoading || isRecording}
            aria-label="Message composer"
            className="w-full px-4 py-3 text-sm text-[var(--ink)] bg-transparent focus:outline-none resize-none disabled:opacity-50 font-sans-ui placeholder:text-[#8a9e8c] leading-relaxed"
          />
        </div>

        {/* Microphone Button */}
        <button
          type="button"
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isLoading && !isRecording}
          title={isRecording ? "Stop recording" : "Start voice input"}
          aria-label={isRecording ? "Stop recording" : "Start voice input"}
          className={`p-3.5 rounded-[var(--r-lg)] border transition-all flex items-center justify-center shrink-0 cursor-pointer ${
            isRecording
              ? "bg-rose-600 text-white border-rose-700 animate-pulse shadow-md"
              : "bg-white text-[#5a6e5c] border-[var(--border-dk)] hover:bg-[rgba(122,158,126,0.08)] hover:text-[var(--ink)] hover:border-[var(--sage)] shadow-xs"
          }`}
        >
          {isRecording ? <Square className="w-5 h-5 fill-white" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Send Button */}
        <button
          type="submit"
          disabled={!text.trim() || isLoading}
          aria-label="Send message"
          title="Send message (Enter)"
          className="p-3.5 bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] disabled:opacity-40 disabled:cursor-not-allowed rounded-[var(--r-lg)] shadow-xs transition-all flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 active:scale-95"
        >
          {isLoading ? (
            <RefreshCw className="w-5 h-5 animate-spin text-[var(--ink)]" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </form>
    </div>
  );
};
