import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Square, AlertCircle } from "lucide-react";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  placeholder?: string;
  className?: string;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({
  onTranscript,
  className = "",
}) => {
  const [isListening, setIsListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onstart = () => {
      setIsListening(true);
      setErrorMsg(null);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    rec.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
      
      switch (event.error) {
        case "not-allowed":
          setErrorMsg("Microphone permission denied.");
          break;
        case "no-speech":
          setErrorMsg("No speech detected. Try again.");
          break;
        case "network":
          setErrorMsg("Network error occurred.");
          break;
        default:
          setErrorMsg("Voice input failed.");
      }
      
      // Auto clear error message after 3 seconds
      setTimeout(() => {
        setErrorMsg(null);
      }, 3000);
    };

    rec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        onTranscript(transcript);
      }
    };

    recognitionRef.current = rec;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [onTranscript]);

  const toggleListening = () => {
    if (!isSupported || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Failed to start speech recognition:", err);
      }
    }
  };

  if (!isSupported) {
    return (
      <button
        type="button"
        disabled
        title="Voice search is not supported in this browser."
        className={`p-2.5 rounded-[var(--r)] border border-[var(--border-dk)] bg-gray-50 text-gray-300 cursor-not-allowed ${className}`}
      >
        <MicOff className="w-4 h-4" />
      </button>
    );
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={toggleListening}
        title={isListening ? "Stop listening" : "Search using voice"}
        className={`p-2.5 rounded-[var(--r)] border transition-all duration-200 cursor-pointer flex items-center justify-center ${
          isListening
            ? "bg-red-50 text-red-600 border-red-200 animate-pulse scale-105"
            : "bg-white text-[#5a6e5c] border-[var(--border-dk)] hover:bg-[rgba(122,158,126,0.08)] hover:text-[var(--ink)]"
        } ${className}`}
      >
        {isListening ? (
          <Square className="w-4 h-4 fill-red-600 stroke-red-600" />
        ) : (
          <Mic className="w-4 h-4" />
        )}
      </button>

      {/* Floating Error Notice */}
      {errorMsg && (
        <div className="absolute right-0 bottom-full mb-2 bg-rose-50 border border-rose-200 text-rose-800 text-[10px] px-2 py-1 rounded-[var(--r)] shadow-md flex items-center gap-1.5 whitespace-nowrap z-55 animate-in fade-in slide-in-from-bottom-1 duration-150">
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Floating Listening Indicator */}
      {isListening && (
        <div className="absolute right-0 bottom-full mb-2 bg-[var(--ink)] text-[var(--cream)] text-[10px] px-2.5 py-1.5 rounded-[var(--r)] shadow-md flex items-center gap-2 whitespace-nowrap z-55 animate-in fade-in slide-in-from-bottom-1 duration-150 font-medium">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          <span>Listening... Speak now</span>
        </div>
      )}
    </div>
  );
};
