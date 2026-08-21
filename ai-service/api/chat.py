import uuid
import asyncio
from fastapi import APIRouter, Depends, HTTPException, Header, Request, File, UploadFile, Form
from fastapi.responses import StreamingResponse, Response
from typing import Optional, List, Dict

from models.schemas import ChatRequest, ChatResponse, ChatResponseData, SourceItem
from utils.auth import get_current_user, AuthenticatedUser
from utils.sanitizer import sanitize_message, sanitize_conversation_id
from agents.routerAgent import router_agent
from agents.knowledgeAgent import knowledge_agent
from agents.regulationAgent import regulation_agent
from agents.complianceAgent import compliance_agent
from agents.actionPlanAgent import action_plan_agent
from agents.lcaAgent import lca_agent
from agents.passportAgent import passport_agent
from services.contextBuilder import context_builder
from services.conversationService import conversation_service
from services.voice.provider import get_voice_provider
from services.voice.base import VoiceProviderError

router = APIRouter(prefix="", tags=["AI Assistant"])

# ── Agent Registry ───────────────────────────────────────────────────────────
AGENT_REGISTRY = {
    "KnowledgeAgent":   knowledge_agent,
    "RegulationAgent":  regulation_agent,
    "ComplianceAgent":  compliance_agent,
    "ActionPlanAgent":  action_plan_agent,
    "LCAAgent":         lca_agent,
    "PassportAgent":    passport_agent,
}

# ── Role-aware suggested questions ───────────────────────────────────────────
SUGGESTIONS: Dict[str, List[str]] = {
    "COMPANY": [
        "Explain my overall compliance score",
        "What are my pending action plan tasks?",
        "Explain my LCA carbon footprint results",
        "How do I improve my ESPR compliance?",
        "What requirements am I missing in my compliance dashboard?",
        "Explain my Digital Product Passport",
        "What is my biggest sustainability weakness?",
        "How is my compliance score calculated?",
    ],
    "NORMAL": [
        "What is the EU ESPR regulation?",
        "Explain the Digital Product Passport (DPP)",
        "What is GOTS certification?",
        "What is the circular economy?",
        "What does CSRD require companies to report?",
        "What is OEKO-TEX certification?",
        "How is carbon footprint calculated in textiles?",
        "What does supply chain traceability mean?",
    ],
    "ADMIN": [
        "Explain my overall compliance score",
        "What regulations are currently indexed in the system?",
        "What is the EU ESPR regulation?",
        "Explain the Digital Product Passport (DPP)",
        "What is GOTS certification?",
        "How do I improve ESPR compliance for textiles?",
        "What is CSRD and who does it apply to?",
        "What sustainability concepts are in the knowledge base?",
    ],
}


# ── POST /chat ────────────────────────────────────────────────────────────────
# ── POST /chat ────────────────────────────────────────────────────────────────
@router.post("/chat", response_model=ChatResponse)
@router.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(
    req: ChatRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
    authorization: Optional[str] = Header(None),
):
    # 0. Sanitize user input (prompt injection protection)
    clean_message = sanitize_message(req.message)
    if not clean_message:
        raise HTTPException(status_code=400, detail="Message is empty or was rejected by the content filter.")

    conversation_id = sanitize_conversation_id(req.conversationId or "") or str(uuid.uuid4())
    token = authorization.split()[1] if authorization and " " in authorization else None

    # 1. Fetch rolling conversation history
    chat_history = conversation_service.get_recent_history(
        user_id=current_user.id,
        conversation_id=conversation_id,
        limit=10,
    )

    # 2. Authorization-first company context (COMPANY / ADMIN only; NEVER from Gemini)
    company_context = await context_builder.get_company_context_summary(
        user_id=current_user.id,
        role=current_user.role,
        auth_token=token,
    )

    # 3. Route to specialist agent (intent classification)
    selected_agent_name = router_agent.route(clean_message, user_role=current_user.role)
    specialist_agent = AGENT_REGISTRY.get(selected_agent_name, knowledge_agent)

    # 4. Execute agent
    result = await specialist_agent.run(
        question=clean_message,
        user_role=current_user.role,
        company_context=company_context,
        chat_history=chat_history,
    )

    answer     = result.get("answer", "")
    sources    = [SourceItem(**s) for s in result.get("sources", [])]
    agent_used = result.get("agent", selected_agent_name)

    # 5. Persist conversation history (persist original sanitized message, not raw user input)
    conversation_service.save_message(current_user.id, conversation_id, "user", clean_message)
    conversation_service.save_message(current_user.id, conversation_id, "assistant", answer)

    # 6. Optional TTS synthesis
    audio_url = None
    voice_available = True
    if req.voiceResponse:
        try:
            voice_provider = get_voice_provider()
            import re
            plain_text = re.sub(r'[*_#`]', '', answer)[:1500]
            audio_bytes = await voice_provider.synthesize(plain_text)
            if audio_bytes and len(audio_bytes) > 0:
                audio_url = f"/api/chat/{conversation_id}/speak"
            else:
                voice_available = False
        except Exception as e:
            voice_available = False

    return ChatResponse(
        success=True,
        data=ChatResponseData(
            answer=answer,
            sources=sources,
            agent=agent_used,
            intent=selected_agent_name,
            conversationId=conversation_id,
            transcript=clean_message if req.inputType == "voice" else None,
            audioUrl=audio_url,
            voiceAvailable=voice_available,
        ),
    )


# ── POST /chat/voice — Speech-to-Text + AI Pipeline ────────────────────────
@router.post("/chat/voice", response_model=ChatResponse)
@router.post("/api/chat/voice", response_model=ChatResponse)
async def voice_chat_endpoint(
    audio: UploadFile = File(..., description="Audio file upload"),
    conversationId: Optional[str] = Form(None),
    voiceResponse: Optional[bool] = Form(False),
    current_user: AuthenticatedUser = Depends(get_current_user),
    authorization: Optional[str] = Header(None),
):
    if current_user.id == "anonymous":
        raise HTTPException(status_code=401, detail="Authentication required for voice chat.")

    audio_bytes = await audio.read()
    if len(audio_bytes) == 0:
        raise HTTPException(status_code=400, detail="Empty audio file received.")

    if len(audio_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Audio file too large. Maximum size is 10 MB.")

    content_type = audio.content_type or "audio/webm"
    voice_provider = get_voice_provider()

    try:
        transcript = await voice_provider.transcribe(audio_bytes, mime_type=content_type)
    except VoiceProviderError as e:
        raise HTTPException(status_code=503, detail=f"Voice transcription failed: {str(e)}")

    if not transcript or not transcript.strip():
        raise HTTPException(status_code=400, detail="No speech detected in audio file.")

    # Feed transcribed text into standard chat request
    chat_req = ChatRequest(
        message=transcript,
        conversationId=conversationId,
        inputType="voice",
        voiceResponse=voiceResponse,
    )

    return await chat_endpoint(req=chat_req, current_user=current_user, authorization=authorization)


# ── POST /chat/{conversation_id}/speak — Synthesize last assistant answer ────
@router.post("/chat/{conversation_id}/speak")
@router.post("/api/chat/{conversation_id}/speak")
async def speak_conversation_endpoint(
    conversation_id: str,
    text: Optional[str] = None,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    if current_user.id == "anonymous":
        raise HTTPException(status_code=401, detail="Authentication required.")

    if not text:
        history = conversation_service.get_recent_history(
            user_id=current_user.id,
            conversation_id=conversation_id,
            limit=5,
        )
        assistant_msgs = [m["content"] for m in history if m.get("role") == "assistant"]
        if not assistant_msgs:
            raise HTTPException(status_code=404, detail="No assistant response found to synthesize.")
        text = assistant_msgs[-1]

    import re
    clean_text = re.sub(r'[*_#`]', '', text)[:2000]
    voice_provider = get_voice_provider()

    try:
        audio_bytes = await voice_provider.synthesize(clean_text)
        if not audio_bytes or len(audio_bytes) == 0:
            return {
                "success": True,
                "data": {
                    "provider": voice_provider.provider_name,
                    "note": "Text-to-speech is unconfigured or operating in stub mode.",
                    "voiceAvailable": False,
                }
            }

        return Response(
            content=audio_bytes,
            media_type="audio/mpeg",
            headers={"Content-Disposition": "inline; filename=response.mp3"}
        )
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Voice synthesis failed: {str(e)}")


# ── POST /chat/stream (SSE streaming stub) ────────────────────────────────────
@router.post("/chat/stream")
@router.post("/api/chat/stream")
async def stream_chat_endpoint(
    req: ChatRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
    authorization: Optional[str] = Header(None),
):
    """
    Streaming chat endpoint using Server-Sent Events (SSE).
    Currently calls the main chat pipeline and streams the answer token-by-token
    as a series of SSE data events, with a final [DONE] marker.

    Note: Full streaming requires the LLM SDK to support streaming mode.
    This implementation wraps the full response with word-chunked SSE for
    compatibility with the current Gemini REST API integration.
    """
    clean_message = sanitize_message(req.message)
    if not clean_message:
        raise HTTPException(status_code=400, detail="Message is empty or was rejected by the content filter.")

    conversation_id = sanitize_conversation_id(req.conversationId or "") or str(uuid.uuid4())
    token = authorization.split()[1] if authorization and " " in authorization else None

    chat_history = conversation_service.get_recent_history(
        user_id=current_user.id,
        conversation_id=conversation_id,
        limit=10,
    )

    company_context = await context_builder.get_company_context_summary(
        user_id=current_user.id,
        role=current_user.role,
        auth_token=token,
    )

    selected_agent_name = router_agent.route(clean_message, user_role=current_user.role)
    specialist_agent = AGENT_REGISTRY.get(selected_agent_name, knowledge_agent)

    result = await specialist_agent.run(
        question=clean_message,
        user_role=current_user.role,
        company_context=company_context,
        chat_history=chat_history,
    )

    answer     = result.get("answer", "")
    agent_used = result.get("agent", selected_agent_name)

    conversation_service.save_message(current_user.id, conversation_id, "user", clean_message)
    conversation_service.save_message(current_user.id, conversation_id, "assistant", answer)

    async def event_generator():
        # Stream word-by-word for visual streaming effect
        words = answer.split()
        chunk_size = 3  # 3 words per SSE event
        for i in range(0, len(words), chunk_size):
            chunk = " ".join(words[i:i + chunk_size])
            yield f"data: {chunk}\n\n"
            await asyncio.sleep(0.04)  # ~25 tokens/sec cadence

        # Final event with metadata
        import json
        meta = json.dumps({
            "conversationId": conversation_id,
            "agent": agent_used,
            "intent": selected_agent_name,
        })
        yield f"data: [DONE] {meta}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


# ── GET /chat/conversations ───────────────────────────────────────────────────
@router.get("/chat/conversations")
@router.get("/api/chat/conversations")
async def list_conversations(
    limit: int = 20,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """
    Returns a paginated list of distinct conversation sessions for the authenticated user.
    Each entry includes conversationId, messageCount, lastMessage preview, lastTimestamp.
    """
    if current_user.id == "anonymous":
        return {"success": True, "data": []}

    conversations = conversation_service.get_user_conversations(
        user_id=current_user.id,
        limit=min(limit, 50),  # Cap at 50 regardless of query param
    )
    return {"success": True, "data": conversations}


# ── GET /chat/history ─────────────────────────────────────────────────────────
@router.get("/chat/history")
@router.get("/api/chat/history")
async def get_history(
    conversationId: str,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    history = conversation_service.get_recent_history(
        user_id=current_user.id,
        conversation_id=conversationId,
        limit=20,
    )
    return {
        "success": True,
        "data": {
            "conversationId": conversationId,
            "messages": history,
        },
    }


# ── DELETE /chat/history/{conversation_id} ────────────────────────────────────
@router.delete("/chat/history/{conversation_id}")
@router.delete("/api/chat/history/{conversation_id}")
async def delete_history(
    conversation_id: str,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    deleted = conversation_service.delete_conversation(current_user.id, conversation_id)
    return {
        "success": True,
        "message": (
            f"Conversation '{conversation_id}' deleted successfully."
            if deleted
            else "Conversation not found."
        ),
    }


# ── GET /chat/suggestions ─────────────────────────────────────────────────────
@router.get("/chat/suggestions")
@router.get("/api/chat/suggestions")
async def get_suggestions(
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """
    Returns a list of role-aware suggested questions for the AI chat interface.
    COMPANY users see company-specific prompts; NORMAL users see educational prompts.
    """
    role = current_user.role.upper()
    questions = SUGGESTIONS.get(role, SUGGESTIONS["NORMAL"])

    return {
        "success": True,
        "data": {
            "role": role,
            "suggestions": questions,
        },
    }
