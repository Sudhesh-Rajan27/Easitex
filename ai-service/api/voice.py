"""
Voice API Router — EasiTex AI Assistant
Provides two decoupled endpoints:
  POST /voice/transcribe  — Speech-to-Text (audio bytes → text)
  POST /voice/synthesize  — Text-to-Speech (text → audio bytes)

Design constraint from Phase 13 spec:
  "Separate into two components: A. Speech-to-text, B. Text-to-speech.
   Do NOT couple speech recognition to the AI reasoning engine."

These endpoints are deliberately independent of the /chat endpoint.
The frontend calls /voice/transcribe to get text, then feeds it to /chat.
The frontend calls /voice/synthesize AFTER it has the AI answer text.
"""
import logging
from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, Form
from fastapi.responses import Response
from typing import Optional
from pydantic import BaseModel

from utils.auth import get_current_user, AuthenticatedUser
from services.voice.provider import get_voice_provider
from services.voice.base import VoiceProviderError

logger = logging.getLogger(__name__)

router = APIRouter(prefix="", tags=["Voice"])


# ── Request/Response Schemas ─────────────────────────────────────────────────

class TranscribeResponse(BaseModel):
    success: bool = True
    data: dict


class SynthesizeRequest(BaseModel):
    text: str
    voice_id: Optional[str] = None


# ── POST /voice/transcribe ────────────────────────────────────────────────────

@router.post("/voice/transcribe", response_model=TranscribeResponse)
@router.post("/api/voice/transcribe", response_model=TranscribeResponse)
async def transcribe_audio(
    audio: UploadFile = File(..., description="Audio file (WebM, WAV, MP3, OGG)"),
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """
    Speech-to-Text endpoint.

    Accepts a multipart audio file upload and returns the transcribed text.
    The client (browser MediaRecorder) typically sends audio/webm;codecs=opus.

    Authentication:
      - Requires valid JWT (both NORMAL and COMPANY users can use voice)
      - Anonymous access is rejected

    Response:
      { success: true, data: { transcript: "...", provider: "stub" } }
    """
    if current_user.id == "anonymous":
        raise HTTPException(status_code=401, detail="Authentication required for voice transcription.")

    # Validate file MIME type
    allowed_mime_prefixes = ("audio/", "video/webm")
    content_type = audio.content_type or ""
    if not any(content_type.startswith(prefix) for prefix in allowed_mime_prefixes):
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported audio format: '{content_type}'. "
                   f"Accepted: audio/webm, audio/wav, audio/mp3, audio/ogg."
        )

    # File size guard (max 10 MB)
    audio_bytes = await audio.read()
    if len(audio_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Audio file too large. Maximum size is 10 MB."
        )

    if len(audio_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty audio file received.")

    try:
        provider = get_voice_provider()
        transcript = await provider.transcribe(audio_bytes, mime_type=content_type or "audio/webm")

        logger.info(
            f"[Voice/Transcribe] user={current_user.id} | "
            f"provider={provider.provider_name} | "
            f"audio_size={len(audio_bytes)} bytes | "
            f"transcript_length={len(transcript)} chars"
        )

        return TranscribeResponse(
            success=True,
            data={
                "transcript": transcript,
                "provider": provider.provider_name,
            }
        )

    except VoiceProviderError as e:
        logger.error(f"[Voice/Transcribe] VoiceProviderError: {e}")
        raise HTTPException(status_code=503, detail=f"Voice transcription service unavailable: {str(e)}")

    except Exception as e:
        logger.error(f"[Voice/Transcribe] Unexpected error: {e}")
        raise HTTPException(status_code=500, detail="Voice transcription failed. Please try again.")


# ── POST /voice/synthesize ────────────────────────────────────────────────────

@router.post("/voice/synthesize")
@router.post("/api/voice/synthesize")
async def synthesize_text(
    req: SynthesizeRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """
    Text-to-Speech endpoint.

    Accepts a JSON body with { text, voice_id? } and returns:
      - If provider is real: raw MP3 audio bytes with Content-Type: audio/mpeg
      - If provider is stub: JSON with { success: true, data: { provider, note } }

    The frontend checks Content-Type to decide whether to play audio or show a notice.

    Authentication:
      - Requires valid JWT (both NORMAL and COMPANY users can use voice)
      - Anonymous access is rejected

    Text limits:
      - Maximum 2000 characters to prevent abuse
    """
    if current_user.id == "anonymous":
        raise HTTPException(status_code=401, detail="Authentication required for voice synthesis.")

    text = (req.text or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    if len(text) > 2000:
        # Truncate rather than reject — user's AI answer may be long
        text = text[:2000]
        logger.warning(f"[Voice/Synthesize] Text truncated to 2000 chars for user={current_user.id}")

    # Strip markdown before synthesizing (remove **bold**, _italic_, # headings, - bullets)
    import re
    clean_text = re.sub(r'[*_#`]', '', text)
    clean_text = re.sub(r'\n+', '. ', clean_text)
    clean_text = clean_text.strip()

    try:
        provider = get_voice_provider()
        audio_bytes = await provider.synthesize(clean_text, voice_id=req.voice_id)

        logger.info(
            f"[Voice/Synthesize] user={current_user.id} | "
            f"provider={provider.provider_name} | "
            f"text_length={len(clean_text)} chars | "
            f"audio_size={len(audio_bytes)} bytes"
        )

        # Stub provider returns empty bytes — return JSON notice instead
        if len(audio_bytes) == 0:
            return {
                "success": True,
                "data": {
                    "provider": provider.provider_name,
                    "note": "Text-to-speech is not yet configured. Set VOICE_PROVIDER in .env to enable audio.",
                    "audio": None,
                }
            }

        # Real provider — return raw MP3
        return Response(
            content=audio_bytes,
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": "inline; filename=response.mp3",
                "X-Voice-Provider": provider.provider_name,
            },
        )

    except VoiceProviderError as e:
        logger.error(f"[Voice/Synthesize] VoiceProviderError: {e}")
        raise HTTPException(status_code=503, detail=f"Voice synthesis service unavailable: {str(e)}")

    except Exception as e:
        logger.error(f"[Voice/Synthesize] Unexpected error: {e}")
        raise HTTPException(status_code=500, detail="Voice synthesis failed. Please try again.")
