"""
WhatsApp Webhook Architecture — EasiTex AI Assistant
Phase 13 spec: "Create the service abstraction and webhook architecture only.
Do not fabricate credentials."

This module establishes:
  GET  /whatsapp/webhook  — WhatsApp Cloud API webhook verification (challenge-echo)
  POST /whatsapp/webhook  — Incoming message handler (receipt → queue → AI response)

WhatsApp Business API provider: Meta WhatsApp Cloud API (graph.facebook.com/v18.0)
Required env vars (not required to be set — service gracefully degrades without them):
  WHATSAPP_VERIFY_TOKEN  — Your webhook verify token (you define this in Meta dashboard)
  WHATSAPP_ACCESS_TOKEN  — Your Meta Business permanent or system user access token
  WHATSAPP_PHONE_ID      — The WhatsApp Phone Number ID from Meta developer console

When these are not set, the module:
  - Responds to GET verification challenge with 403 (missing token)
  - Responds to POST messages with 200 OK (receipt acknowledged) but does not send replies
  - Logs a clear warning to prompt setup

Integration status: WEBHOOK ARCHITECTURE ONLY. Message dispatch requires valid credentials.
"""
import os
import hmac
import hashlib
import logging
import httpx
from fastapi import APIRouter, Request, HTTPException, Query
from fastapi.responses import PlainTextResponse
from typing import Optional

from utils.auth import get_current_user, AuthenticatedUser

logger = logging.getLogger(__name__)

router = APIRouter(prefix="", tags=["WhatsApp"])

# ── Configuration ─────────────────────────────────────────────────────────────
WHATSAPP_VERIFY_TOKEN = os.getenv("WHATSAPP_VERIFY_TOKEN", "")
WHATSAPP_ACCESS_TOKEN = os.getenv("WHATSAPP_ACCESS_TOKEN", "")
WHATSAPP_PHONE_ID     = os.getenv("WHATSAPP_PHONE_ID", "")
WHATSAPP_APP_SECRET   = os.getenv("WHATSAPP_APP_SECRET", "")  # For webhook signature verification

GRAPH_API_BASE = "https://graph.facebook.com/v18.0"


# ── Helpers ───────────────────────────────────────────────────────────────────

def _verify_webhook_signature(payload: bytes, x_hub_signature: Optional[str]) -> bool:
    """
    Verifies the X-Hub-Signature-256 header sent by Meta for POST webhooks.
    Prevents forged webhook deliveries.
    Returns True if signature matches or if APP_SECRET is not configured (dev mode).
    """
    if not WHATSAPP_APP_SECRET:
        return True  # Dev mode — no secret configured

    if not x_hub_signature:
        return False

    expected = "sha256=" + hmac.new(
        WHATSAPP_APP_SECRET.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()

    return hmac.compare_digest(expected, x_hub_signature)


async def _send_whatsapp_reply(phone_number: str, message_text: str) -> bool:
    """
    Sends a text reply to a WhatsApp user via Meta Cloud API.
    Returns True if sent, False if credentials not configured or call fails.
    """
    if not WHATSAPP_ACCESS_TOKEN or not WHATSAPP_PHONE_ID:
        logger.warning(
            "[WhatsApp] Cannot send reply: WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_ID not configured. "
            "Set these env vars to enable WhatsApp message dispatch."
        )
        return False

    payload = {
        "messaging_product": "whatsapp",
        "to": phone_number,
        "type": "text",
        "text": {"body": message_text[:4096]},  # WhatsApp max message length
    }

    url = f"{GRAPH_API_BASE}/{WHATSAPP_PHONE_ID}/messages"

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.post(
                url,
                json=payload,
                headers={
                    "Authorization": f"Bearer {WHATSAPP_ACCESS_TOKEN}",
                    "Content-Type": "application/json",
                }
            )
            if res.status_code == 200:
                logger.info(f"[WhatsApp] Reply sent to {phone_number[:6]}***")
                return True
            else:
                logger.error(f"[WhatsApp] API error {res.status_code}: {res.text[:200]}")
                return False

    except Exception as e:
        logger.error(f"[WhatsApp] Failed to send reply: {e}")
        return False


async def _process_whatsapp_message(from_number: str, text_body: str) -> None:
    """
    Processes an incoming WhatsApp message through the EasiTex AI pipeline.

    Architecture:
      WhatsApp → Webhook POST → _process_whatsapp_message()
                                  → route to AI agent (KnowledgeAgent by default for WhatsApp)
                                  → _send_whatsapp_reply()

    Note: WhatsApp users are always treated as NORMAL role (no company context).
    Company-specific analysis must be done through the authenticated web application.
    """
    try:
        from agents.routerAgent import router_agent
        from agents.knowledgeAgent import knowledge_agent
        from agents.regulationAgent import regulation_agent
        from utils.sanitizer import sanitize_message

        # Sanitize input before processing
        clean_text = sanitize_message(text_body)
        if not clean_text:
            await _send_whatsapp_reply(from_number, "Your message could not be processed. Please try again.")
            return

        # Route intent (NORMAL role for all WhatsApp users)
        selected_agent_name = router_agent.route(clean_text, user_role="NORMAL")

        # For WhatsApp, restrict to knowledge + regulation (no company-specific agents)
        WHATSAPP_ALLOWED_AGENTS = {"KnowledgeAgent", "RegulationAgent"}
        if selected_agent_name not in WHATSAPP_ALLOWED_AGENTS:
            selected_agent_name = "RegulationAgent"

        from agents.knowledgeAgent import knowledge_agent
        from agents.regulationAgent import regulation_agent

        agent_map = {
            "KnowledgeAgent": knowledge_agent,
            "RegulationAgent": regulation_agent,
        }
        agent = agent_map[selected_agent_name]

        result = await agent.run(
            question=clean_text,
            user_role="NORMAL",
            company_context=None,
            chat_history=[],
        )

        answer = result.get("answer", "I'm unable to answer that right now. Please visit EasiTex.com for assistance.")

        # WhatsApp has no markdown rendering — strip formatting
        import re
        plain_answer = re.sub(r'[*_`#]', '', answer)
        plain_answer = re.sub(r'\n{3,}', '\n\n', plain_answer)

        # Truncate to WhatsApp message limit
        if len(plain_answer) > 4096:
            plain_answer = plain_answer[:4000] + "\n\n[See full answer at EasiTex.com]"

        await _send_whatsapp_reply(from_number, plain_answer)

    except Exception as e:
        logger.error(f"[WhatsApp] Error processing message from {from_number[:6]}***: {e}")
        await _send_whatsapp_reply(
            from_number,
            "I encountered an error processing your request. Please try again or visit EasiTex.com."
        )


# ── GET /whatsapp/webhook — Verification challenge ────────────────────────────

@router.get("/whatsapp/webhook")
@router.get("/api/whatsapp/webhook")
async def verify_webhook(
    hub_mode: Optional[str] = Query(None, alias="hub.mode"),
    hub_verify_token: Optional[str] = Query(None, alias="hub.verify_token"),
    hub_challenge: Optional[str] = Query(None, alias="hub.challenge"),
):
    """
    WhatsApp Cloud API webhook verification endpoint.

    Meta sends a GET request when you register a webhook URL in Meta Business dashboard.
    This endpoint must echo back hub.challenge if hub.verify_token matches.

    Setup: Set WHATSAPP_VERIFY_TOKEN in .env to the same value you enter in Meta dashboard.
    """
    if not WHATSAPP_VERIFY_TOKEN:
        logger.warning(
            "[WhatsApp] Webhook verification attempted but WHATSAPP_VERIFY_TOKEN is not set. "
            "Set WHATSAPP_VERIFY_TOKEN in .env to enable WhatsApp integration."
        )
        raise HTTPException(
            status_code=403,
            detail="WhatsApp integration not configured. Set WHATSAPP_VERIFY_TOKEN in .env."
        )

    if hub_mode == "subscribe" and hub_verify_token == WHATSAPP_VERIFY_TOKEN:
        logger.info("[WhatsApp] Webhook verification successful.")
        return PlainTextResponse(content=hub_challenge or "", status_code=200)

    logger.warning(f"[WhatsApp] Webhook verification failed — token mismatch or wrong mode: mode={hub_mode}")
    raise HTTPException(status_code=403, detail="Webhook verification failed.")


# ── POST /whatsapp/webhook — Incoming messages ────────────────────────────────

@router.post("/whatsapp/webhook")
@router.post("/api/whatsapp/webhook")
async def receive_message(request: Request):
    """
    WhatsApp Cloud API incoming message webhook.

    Meta sends POST requests here for:
      - Incoming user messages (text, voice, image)
      - Message status updates (sent, delivered, read)
      - Template message replies

    Always returns 200 OK immediately — Meta requires a sub-5-second response.
    Message processing happens asynchronously after the response.

    Signature verification: Set WHATSAPP_APP_SECRET in .env for production security.
    """
    import asyncio

    # Verify signature (production security)
    body_bytes = await request.body()
    x_hub_signature = request.headers.get("X-Hub-Signature-256")

    if not _verify_webhook_signature(body_bytes, x_hub_signature):
        logger.warning("[WhatsApp] Webhook signature verification failed — possible forgery attempt.")
        raise HTTPException(status_code=403, detail="Invalid webhook signature.")

    try:
        payload = await request.json()
    except Exception:
        logger.error("[WhatsApp] Failed to parse webhook JSON body.")
        # Still return 200 to prevent Meta from retrying
        return {"success": True, "message": "Received"}

    # Extract messages from Meta's webhook format
    entries = payload.get("entry", [])
    for entry in entries:
        for change in entry.get("changes", []):
            value = change.get("value", {})
            messages = value.get("messages", [])

            for message in messages:
                msg_type = message.get("type")
                from_number = message.get("from", "")

                if msg_type == "text":
                    text_body = message.get("text", {}).get("body", "").strip()
                    if text_body and from_number:
                        # Fire and forget — don't block the 200 OK response
                        asyncio.create_task(
                            _process_whatsapp_message(from_number, text_body)
                        )
                        logger.info(f"[WhatsApp] Text message queued from {from_number[:6]}***")

                elif msg_type == "audio":
                    # Voice messages — transcribe then process (future implementation)
                    logger.info(f"[WhatsApp] Audio message received from {from_number[:6]}*** — voice processing not yet implemented.")
                    asyncio.create_task(
                        _send_whatsapp_reply(
                            from_number,
                            "Voice messages are not yet supported. Please send your question as text."
                        )
                    )

                elif msg_type in ("image", "document", "sticker"):
                    logger.info(f"[WhatsApp] Media message ({msg_type}) from {from_number[:6]}*** — not processed.")

                # Status updates (sent/delivered/read) — acknowledge silently
                statuses = value.get("statuses", [])
                for status in statuses:
                    logger.debug(
                        f"[WhatsApp] Message status: {status.get('status')} "
                        f"for message {status.get('id')}"
                    )

    # Always return 200 immediately
    return {"success": True, "message": "Received"}


# ── GET /whatsapp/status — Integration health check ───────────────────────────

@router.get("/whatsapp/status")
@router.get("/api/whatsapp/status")
async def whatsapp_status():
    """
    Returns the current WhatsApp integration configuration status.
    Useful for the admin panel to display whether WhatsApp is ready.
    """
    is_configured = bool(WHATSAPP_VERIFY_TOKEN and WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_ID)

    return {
        "success": True,
        "data": {
            "configured": is_configured,
            "verifyToken": bool(WHATSAPP_VERIFY_TOKEN),
            "accessToken": bool(WHATSAPP_ACCESS_TOKEN),
            "phoneId": bool(WHATSAPP_PHONE_ID),
            "appSecret": bool(WHATSAPP_APP_SECRET),
            "status": "ready" if is_configured else "not_configured",
            "message": (
                "WhatsApp integration is ready."
                if is_configured
                else "Set WHATSAPP_VERIFY_TOKEN, WHATSAPP_ACCESS_TOKEN, and WHATSAPP_PHONE_ID in .env to enable WhatsApp."
            ),
        },
    }
