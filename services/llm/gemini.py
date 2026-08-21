import logging
import httpx
from typing import Optional
from services.llm.base import BaseLLMProvider
from utils.config import settings

logger = logging.getLogger(__name__)

class GeminiLLMProvider(BaseLLMProvider):
    """
    Google Gemini LLM Provider with reliable fallback synthesis.
    """

    def __init__(self, api_key: str = None, model_name: str = None):
        self.api_key = api_key or settings.GEMINI_API_KEY
        self.model_name = model_name or settings.GEMINI_MODEL_NAME

    async def generate_response(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        if self.api_key:
            try:
                # Attempt direct HTTP call to Gemini API
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent?key={self.api_key}"
                full_text = f"{system_prompt}\n\n{prompt}" if system_prompt else prompt
                payload = {
                    "contents": [{
                        "parts": [{"text": full_text}]
                    }]
                }
                async with httpx.AsyncClient(timeout=20.0) as client:
                    res = await client.post(url, json=payload)
                    if res.status_code == 200:
                        data = res.json()
                        candidates = data.get("candidates", [])
                        if candidates:
                            parts = candidates[0].get("content", {}).get("parts", [])
                            if parts:
                                return parts[0].get("text", "").strip()
            except Exception as e:
                logger.warning(f"Gemini API invocation error: {e}. Falling back to rule-based synthesis.")

        # Fallback RAG synthesis engine
        return self._generate_fallback_response(prompt)

    def _generate_fallback_response(self, prompt: str) -> str:
        """
        Synthesizes an intelligent, structured response directly from retrieved context.
        """
        if "--- RETRIEVED KNOWLEDGE & REGULATIONS ---" in prompt:
            context_part = prompt.split("--- RETRIEVED KNOWLEDGE & REGULATIONS ---")[1]
            if "--- USER QUESTION ---" in context_part:
                context_part = context_part.split("--- USER QUESTION ---")[0]
            
            lines = [line.strip() for line in context_part.split("\n") if line.strip()]
            snippets = [l for l in lines if not l.startswith("[Source:") and len(l) > 20]
            
            if snippets:
                synthesis = "Based on our indexed knowledge base and active regulatory documents:\n\n"
                synthesis += "• " + "\n• ".join(snippets[:4])
                return synthesis

        if "--- COMPANY CONTEXT ---" in prompt:
            company_part = prompt.split("--- COMPANY CONTEXT ---")[1].split("---")[0]
            return f"Based on your organization's compliance profile:\n\n{company_part.strip()}"

        return "I am your AI Sustainability Compliance Assistant. Please ask any questions regarding EU regulations (ESPR, CSRD, DPP), ESG reporting, carbon accounting, or your company's compliance status."
