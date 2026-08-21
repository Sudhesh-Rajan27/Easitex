import time
import logging
import httpx
from datetime import datetime
from typing import Optional, Dict, Any, List

from services.llm.base import BaseLLMProvider
from services.llm.config import llm_config
from services.llm.router import model_router
from services.llm.retry import retry_service

logger = logging.getLogger(__name__)

class GeminiLLMProvider(BaseLLMProvider):
    """
    Centralized wrapper around Google Gemini APIs.
    Abstracts model selection, retries, rate-limit handling, fallback routing, and structured logging.
    """

    async def generate_response(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        context: Optional[str] = None,
        task_type: Optional[str] = None
    ) -> str:
        # 1. Select initial model via router
        selected_model = model_router.select_model(task_type=task_type, prompt=prompt)
        
        # 2. Combine system prompt, context, and user prompt
        full_prompt = self._build_full_prompt(prompt, system_prompt, context)

        # 3. Execute with retries & model fallback chain
        response_text, log_details = await self._execute_fallback_chain(selected_model, full_prompt, system_prompt)

        # 4. Structured logging (never logs sensitive raw prompt data)
        self._log_request(log_details)

        return response_text

    async def _execute_fallback_chain(
        self, 
        initial_model: str, 
        full_prompt: str, 
        system_prompt: Optional[str]
    ) -> tuple[str, Dict[str, Any]]:
        current_model = initial_model
        fallback_used = False
        total_retries = 0

        while current_model:
            start_time = time.time()
            try:
                # Wrap API call with retry service (exponential backoff)
                res = await retry_service.execute_with_retry(
                    self._call_gemini_api,
                    model_name=current_model,
                    prompt=full_prompt,
                    system_prompt=system_prompt
                )
                elapsed_ms = round((time.time() - start_time) * 1000, 2)
                
                log_details = {
                    "timestamp": datetime.utcnow().isoformat(),
                    "selected_model": current_model,
                    "response_time_ms": elapsed_ms,
                    "retry_count": total_retries,
                    "fallback_used": fallback_used,
                    "status": "success"
                }
                return res, log_details

            except Exception as exc:
                elapsed_ms = round((time.time() - start_time) * 1000, 2)
                total_retries += llm_config.MAX_RETRIES

                next_model = model_router.get_fallback_model(current_model)
                if next_model:
                    logger.warning(
                        f"Model '{current_model}' failed. Triggering fallback to '{next_model}'."
                    )
                    current_model = next_model
                    fallback_used = True
                else:
                    logger.warning(
                        f"All Gemini models exhausted for request. Using RAG synthesis fallback."
                    )
                    break

        # Fallback RAG synthesis engine if all API calls fail or API key is unconfigured
        synthesis = self._generate_fallback_synthesis(full_prompt)
        log_details = {
            "timestamp": datetime.utcnow().isoformat(),
            "selected_model": "synthesis_fallback",
            "response_time_ms": 0,
            "retry_count": total_retries,
            "fallback_used": True,
            "status": "fallback"
        }
        return synthesis, log_details

    async def _call_gemini_api(self, model_name: str, prompt: str, system_prompt: Optional[str]) -> str:
        """
        Low-level API call to Google Gemini REST endpoint with configured parameters.
        """
        if not llm_config.GEMINI_API_KEY:
            raise RuntimeError("GEMINI_API_KEY is not configured.")

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={llm_config.GEMINI_API_KEY}"
        
        contents_payload = []
        if system_prompt:
            contents_payload.append({"role": "user", "parts": [{"text": system_prompt}]})
            contents_payload.append({"role": "model", "parts": [{"text": "Understood. I will act as the AI Sustainability Compliance Assistant."}]})
        
        contents_payload.append({"role": "user", "parts": [{"text": prompt}]})

        payload = {
            "contents": contents_payload,
            "generationConfig": {
                "temperature": llm_config.TEMPERATURE,
                "topP": llm_config.TOP_P,
                "topK": llm_config.TOP_K,
                "maxOutputTokens": llm_config.MAX_OUTPUT_TOKENS,
            }
        }

        async with httpx.AsyncClient(timeout=llm_config.TIMEOUT) as client:
            res = await client.post(url, json=payload)
            res.raise_for_status()
            
            data = res.json()
            candidates = data.get("candidates", [])
            if candidates:
                parts = candidates[0].get("content", {}).get("parts", [])
                if parts:
                    return parts[0].get("text", "").strip()

            raise ValueError("Empty response candidates returned by Gemini API.")

    def _build_full_prompt(self, prompt: str, system_prompt: Optional[str], context: Optional[str]) -> str:
        blocks = []
        if context:
            blocks.append(f"--- CONTEXT ---\n{context}")
        blocks.append(prompt)
        return "\n\n".join(blocks)

    def _generate_fallback_synthesis(self, full_prompt: str) -> str:
        """
        Generates structured response directly from retrieved vector chunks & company context.
        """
        if "--- RETRIEVED KNOWLEDGE & REGULATIONS ---" in full_prompt:
            context_part = full_prompt.split("--- RETRIEVED KNOWLEDGE & REGULATIONS ---")[1]
            if "--- USER QUESTION ---" in context_part:
                context_part = context_part.split("--- USER QUESTION ---")[0]
            
            lines = [l.strip() for l in context_part.split("\n") if l.strip()]
            snippets = [l for l in lines if not l.startswith("[Source:") and len(l) > 20]
            if snippets:
                return "Based on our indexed knowledge base and active regulatory documents:\n\n• " + "\n• ".join(snippets[:4])

        if "--- COMPANY CONTEXT ---" in full_prompt:
            company_part = full_prompt.split("--- COMPANY CONTEXT ---")[1].split("---")[0]
            return f"Based on your organization's compliance profile:\n\n{company_part.strip()}"

        return "I am your AI Sustainability Compliance Assistant. Please ask any questions regarding EU regulations (ESPR, CSRD, DPP), ESG reporting, carbon accounting, or your company's compliance status."

    def _log_request(self, details: Dict[str, Any]) -> None:
        """
        Structured logger recording model execution metrics without logging sensitive prompts.
        """
        logger.info(
            f"[LLM LOG] timestamp={details.get('timestamp')} | "
            f"model={details.get('selected_model')} | "
            f"latency={details.get('response_time_ms')}ms | "
            f"retries={details.get('retry_count')} | "
            f"fallback={details.get('fallback_used')}"
        )
