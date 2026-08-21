"""
Voice provider factory — selects the active voice backend from environment config.

VOICE_PROVIDER env var controls which backend is used:
  - "stub"   (default): StubVoiceProvider — no credentials required, for development/CI
  - "google": GoogleVoiceProvider — requires GOOGLE_CLOUD_API_KEY or service account JSON
  - "openai": OpenAIVoiceProvider — requires OPENAI_API_KEY (uses Whisper + TTS)

To add a new provider:
  1. Create services/voice/<name>_provider.py implementing BaseVoiceProvider
  2. Import it here and add it to the PROVIDER_MAP
  3. Set VOICE_PROVIDER=<name> in .env
"""
import os
import logging

from services.voice.base import BaseVoiceProvider
from services.voice.stub_provider import StubVoiceProvider

logger = logging.getLogger(__name__)

# Provider map — extend when real providers are configured
PROVIDER_MAP = {
    "stub": StubVoiceProvider,
    # "google": GoogleVoiceProvider,   # Uncomment when Google Cloud credentials are available
    # "openai": OpenAIVoiceProvider,   # Uncomment when OpenAI Whisper credentials are available
}

_voice_provider: BaseVoiceProvider | None = None


def get_voice_provider() -> BaseVoiceProvider:
    """
    Singleton factory — returns the configured voice provider instance.
    Defaults to StubVoiceProvider if VOICE_PROVIDER env var is not set
    or points to an unknown provider.
    """
    global _voice_provider

    if _voice_provider is not None:
        return _voice_provider

    requested = os.getenv("VOICE_PROVIDER", "stub").lower().strip()

    provider_class = PROVIDER_MAP.get(requested)
    if provider_class is None:
        logger.warning(
            f"[VoiceProvider] Unknown provider '{requested}'. Falling back to stub provider."
        )
        provider_class = StubVoiceProvider

    _voice_provider = provider_class()
    logger.info(f"[VoiceProvider] Initialized provider: '{_voice_provider.provider_name}'")
    return _voice_provider
