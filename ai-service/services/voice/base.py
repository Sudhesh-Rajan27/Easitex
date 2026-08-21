"""
Abstract voice provider interface for EasiTex AI Assistant.
All voice providers (Google STT/TTS, OpenAI Whisper, stub) must implement this interface.
"""
from abc import ABC, abstractmethod
from typing import Optional


class BaseVoiceProvider(ABC):
    """
    Abstract base class for Speech-to-Text and Text-to-Speech providers.
    Implementations must be stateless (or thread-safe) and async-compatible.
    """

    @abstractmethod
    async def transcribe(self, audio_bytes: bytes, mime_type: str = "audio/webm") -> str:
        """
        Converts audio bytes to text.

        Args:
            audio_bytes: Raw audio binary data (e.g. WebM, WAV, MP3 from browser MediaRecorder)
            mime_type: MIME type of the audio (default: audio/webm;codecs=opus from browser)

        Returns:
            Transcribed text string. Empty string if no speech detected.

        Raises:
            VoiceProviderError: If transcription fails irrecoverably.
        """
        ...

    @abstractmethod
    async def synthesize(self, text: str, voice_id: Optional[str] = None) -> bytes:
        """
        Converts text to speech audio bytes.

        Args:
            text: The text to convert to speech. Should be plain text (no markdown).
            voice_id: Optional voice identifier specific to the provider.

        Returns:
            Raw audio bytes (MP3 format preferred for broad browser compatibility).

        Raises:
            VoiceProviderError: If synthesis fails irrecoverably.
        """
        ...

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Returns the name of this voice provider for logging."""
        ...


class VoiceProviderError(Exception):
    """Raised when a voice provider operation fails irrecoverably."""
    pass
