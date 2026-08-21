"""
Base prompt builder shared by all EasiTex AI agents.
All agent-specific prompts import and extend from this module.
"""
from typing import List, Dict, Any, Optional


def build_prompt(
    system_instructions: str,
    question: str,
    retrieved_items: Optional[List[Dict[str, Any]]] = None,
    company_context: Optional[str] = None,
    chat_history: Optional[List[Dict[str, Any]]] = None,
) -> str:
    """
    Assembles a structured prompt from:
      1. Agent-specific system instructions
      2. Optional company context (COMPANY / ADMIN only)
      3. Retrieved vector chunks from ChromaDB
      4. Rolling conversation history (last 10 turns)
      5. Current user question
    """
    blocks: List[str] = [system_instructions.strip()]

    # ── Company Context ──────────────────────────────────────────────────
    if company_context:
        blocks.append(f"--- COMPANY CONTEXT ---\n{company_context.strip()}")

    # ── Retrieved Knowledge / Regulations ────────────────────────────────
    if retrieved_items:
        chunks: List[str] = []
        for idx, item in enumerate(retrieved_items, start=1):
            meta = item.get("metadata", {})
            title = (
                meta.get("title")
                or meta.get("regulationCode")
                or meta.get("name")
                or f"Document {idx}"
            )
            coll = meta.get("collection", "knowledge")
            chunks.append(f"[Source {idx}: {title} ({coll})]\n{item.get('chunk', '').strip()}")
        blocks.append("--- RETRIEVED KNOWLEDGE & REGULATIONS ---\n" + "\n\n".join(chunks))

    # ── Conversation History ─────────────────────────────────────────────
    if chat_history:
        history_lines: List[str] = []
        for msg in chat_history[-10:]:
            label = "User" if msg.get("role") == "user" else "Assistant"
            history_lines.append(f"{label}: {msg.get('message', '').strip()}")
        if history_lines:
            blocks.append("--- RECENT CONVERSATION ---\n" + "\n".join(history_lines))

    # ── User Question ────────────────────────────────────────────────────
    blocks.append(f"--- USER QUESTION ---\n{question.strip()}")

    return "\n\n".join(blocks)
