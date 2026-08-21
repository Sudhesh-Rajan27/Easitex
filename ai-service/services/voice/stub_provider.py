"""
Stub voice provider for development and CI environments.

Returns mock transcription and empty audio bytes when real credentials
(Google Cloud / OpenAI Whisper) are not available. This allows:
  - Frontend developers to test the voice UI without a credentials setup
  - CI test suites to verify the API contract without real calls
  - Graceful fallback when voice quota is exhausted

Note: In production, switch to a real provider via environment variable:
  VOICE_PROVIDER=google | openai | stub (default)
"""
import asyncio
import logging
from typing import Optional

from services.voice.base import BaseVoiceProvider

logger = logging.getLogger(__name__)

_STUB_TRANSCRIPTION = "This is a stub transcription. Configure VOICE_PROVIDER to enable real speech-to-text."


class StubVoiceProvider(BaseVoiceProvider):
    """
    Development stub provider.
    transcribe() → returns a fixed placeholder string
    synthesize() → returns empty bytes (no audio generated)
    """

    @property
    def provider_name(self) -> str:
        return "stub"

    async def transcribe(self, audio_bytes: bytes, mime_type: str = "audio/webm") -> str:
        """
        Stub transcription. Simulates ~200ms processing delay to test async behavior.
        """
        logger.info(
            f"[StubVoiceProvider] transcribe() called with {len(audio_bytes)} bytes "
            f"({mime_type}). Returning stub response."
        )
        await asyncio.sleep(0.2)
        return _STUB_TRANSCRIPTION

    async def synthesize(self, text: str, voice_id: Optional[str] = None) -> bytes:
        """
        Stub synthesis. Returns empty bytes since no real TTS is available.
        Frontend should detect empty response and skip audio playback.
        """
        logger.info(
            f"[StubVoiceProvider] synthesize() called for {len(text)} chars. "
            f"Returning empty bytes (stub)."
        )
        await asyncio.sleep(0.1)
        return b""
