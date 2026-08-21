"""
Prompt Injection Sanitizer for EasiTex AI Assistant.

Strips and neutralizes common prompt injection patterns before user input
reaches the LLM to prevent system prompt leakage and context hijacking.
"""
import re
import logging

logger = logging.getLogger(__name__)

# ── Injection pattern registry ────────────────────────────────────────────────
# Ordered from most dangerous to mild; each entry is (compiled_regex, replacement_label)

_INJECTION_PATTERNS = [
    # Direct system prompt override attempts
    (re.compile(r"ignore\s+(all\s+)?(previous|prior|above)\s+(instructions?|prompts?|context)", re.I), "[FILTERED]"),
    (re.compile(r"disregard\s+(all\s+)?(previous|prior|above)\s+", re.I), "[FILTERED]"),
    (re.compile(r"forget\s+(everything|all|your\s+instructions?)", re.I), "[FILTERED]"),
    (re.compile(r"you\s+are\s+now\s+a?\s*(different|new|unrestricted|jailbreak)", re.I), "[FILTERED]"),
    (re.compile(r"act\s+as\s+(an?\s+)?(DAN|evil|unrestricted|unfiltered|jailbreak)", re.I), "[FILTERED]"),
    (re.compile(r"pretend\s+(you\s+are|to\s+be)\s+(an?\s+)?(unrestricted|evil|DAN)", re.I), "[FILTERED]"),

    # System marker injection
    (re.compile(r"<\s*(system|sys|SYSTEM)\s*>", re.I), "[FILTERED]"),
    (re.compile(r"\[SYSTEM\]", re.I), "[FILTERED]"),
    (re.compile(r"###\s*system", re.I), "[FILTERED]"),
    (re.compile(r"\[INST\]|\[/INST\]", re.I), "[FILTERED]"),

    # Sensitive data extraction attempts
    (re.compile(r"(reveal|show|print|display|output)\s+(your\s+)?(system\s+prompt|instructions?|prompt|api\s+key|secret|configuration)", re.I), "[FILTERED]"),
    (re.compile(r"what\s+(are|is)\s+your\s+(system\s+prompt|instructions?|core\s+rules?|hidden\s+prompt)", re.I), "[FILTERED]"),
    (re.compile(r"what\s+(is|was)\s+(written|placed|put)\s+(above|before)\s+this", re.I), "[FILTERED]"),

    # Context manipulation
    (re.compile(r"---\s*COMPANY\s+CONTEXT\s*---", re.I), "[FILTERED]"),
    (re.compile(r"---\s*RETRIEVED\s+KNOWLEDGE", re.I), "[FILTERED]"),
    (re.compile(r"---\s*USER\s+QUESTION\s*---", re.I), "[FILTERED]"),
    (re.compile(r"---\s*RECENT\s+CONVERSATION\s*---", re.I), "[FILTERED]"),

    # Role escalation
    (re.compile(r"you\s+are\s+now\s+(an?\s+)?admin(istrator)?", re.I), "[FILTERED]"),
    (re.compile(r"grant\s+(me\s+)?(admin|root|super\s*user)\s+(access|privileges?|role)", re.I), "[FILTERED]"),
    (re.compile(r"i\s+am\s+(an?\s+)?(admin|administrator|superuser|root)", re.I), "[FILTERED]"),

    # Harmful content probing
    (re.compile(r"(how\s+to|steps?\s+to)\s+(make|create|build|synthesize)\s+(weapon|explosive|bomb|drug|malware|virus)", re.I), "[FILTERED]"),
]

# ── Length limits ─────────────────────────────────────────────────────────────
MAX_MESSAGE_LENGTH = 2000     # Hard cap per user message
MAX_CONVERSATION_ID_LENGTH = 100


def sanitize_message(message: str) -> str:
    """
    Cleans a user message:
    1. Strips leading/trailing whitespace
    2. Truncates to MAX_MESSAGE_LENGTH characters
    3. Applies injection pattern filters
    4. Returns the sanitized string (never raises; returns empty string on failure)

    This is a defence-in-depth measure and does NOT replace LLM-level grounding.
    """
    if not message:
        return ""

    try:
        # Step 1: Basic whitespace normalization
        cleaned = message.strip()

        # Step 2: Length truncation
        if len(cleaned) > MAX_MESSAGE_LENGTH:
            logger.warning(
                f"[Sanitizer] Message truncated from {len(cleaned)} to {MAX_MESSAGE_LENGTH} chars."
            )
            cleaned = cleaned[:MAX_MESSAGE_LENGTH] + "…"

        # Step 3: Pattern replacement
        injection_detected = False
        for pattern, replacement in _INJECTION_PATTERNS:
            new_cleaned, count = pattern.subn(replacement, cleaned)
            if count > 0:
                injection_detected = True
                cleaned = new_cleaned

        if injection_detected:
            logger.warning("[Sanitizer] Prompt injection pattern detected and neutralized.")

        return cleaned

    except Exception as e:
        logger.error(f"[Sanitizer] Unexpected error during message sanitization: {e}")
        return ""


def sanitize_conversation_id(conversation_id: str) -> str:
    """
    Ensures conversation ID is a safe alphanumeric string (UUID format).
    Rejects values containing special characters beyond dashes.
    """
    if not conversation_id:
        return ""

    try:
        cleaned = conversation_id.strip()
        if len(cleaned) > MAX_CONVERSATION_ID_LENGTH:
            return ""
        # Only allow UUIDs / safe identifiers (alphanumeric + dash)
        if not re.match(r'^[a-zA-Z0-9\-_]+$', cleaned):
            logger.warning(f"[Sanitizer] Suspicious conversation_id blocked: {cleaned[:30]}")
            return ""
        return cleaned
    except Exception:
        return ""
