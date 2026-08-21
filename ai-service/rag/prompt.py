from typing import List, Dict, Any, Optional

SYSTEM_PROMPT = (
    "You are an AI Sustainability Compliance Assistant.\n"
    "Answer only using the supplied context. Never fabricate information.\n"
    "If information is unavailable, state that it is not available in the current system.\n"
    "Always prioritize retrieved documents over model knowledge."
)

class PromptBuilder:
    @staticmethod
    def build_rag_prompt(
        question: str, 
        retrieved_items: List[Dict[str, Any]], 
        company_context: Optional[str] = None,
        chat_history: Optional[List[Dict[str, Any]]] = None
    ) -> str:
        """
        Formats system instructions, retrieved knowledge & regulations, company context,
        conversation memory, and user question into a structured prompt string.
        """
        prompt_blocks = [SYSTEM_PROMPT]

        if company_context:
            prompt_blocks.append(f"\n--- COMPANY CONTEXT ---\n{company_context}")

        if retrieved_items:
            chunks_text = []
            for idx, item in enumerate(retrieved_items, start=1):
                meta = item.get("metadata", {})
                title = meta.get("title") or meta.get("regulationCode") or "Doc"
                coll = meta.get("collection", "knowledge")
                chunks_text.append(f"[Source: {title} ({coll})]\n{item['chunk']}")
            
            prompt_blocks.append(f"\n--- RETRIEVED KNOWLEDGE & REGULATIONS ---\n" + "\n\n".join(chunks_text))

        if chat_history:
            history_text = []
            for msg in chat_history[-10:]:
                role_label = "User" if msg.get("role") == "user" else "Assistant"
                history_text.append(f"{role_label}: {msg.get('message', '')}")
            if history_text:
                prompt_blocks.append(f"\n--- RECENT CONVERSATION HISTORY ---\n" + "\n".join(history_text))

        prompt_blocks.append(f"\n--- USER QUESTION ---\n{question}")

        return "\n\n".join(prompt_blocks)
