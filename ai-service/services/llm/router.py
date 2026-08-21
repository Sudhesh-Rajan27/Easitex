import re
from typing import Optional
from services.llm.config import llm_config

class ModelRouter:
    """
    Model Routing layer selecting Gemini models based on task complexity.
    """

    def select_model(self, task_type: Optional[str] = None, prompt: Optional[str] = None) -> str:
        if task_type:
            tt = task_type.lower().strip()
            if tt in ["simple", "lite", "greeting", "grammar", "translation", "summarization"]:
                return llm_config.MODEL_FLASH_LITE
            elif tt in ["complex", "pro", "deep_reasoning", "multi_doc", "multi_step"]:
                return llm_config.MODEL_PRO
            elif tt in ["medium", "flash", "knowledge", "regulation", "compliance", "rag"]:
                return llm_config.MODEL_FLASH

        if prompt:
            p = prompt.lower()
            
            # Complex reasoning triggers
            complex_keywords = [
                "compare", "multi-step", "in-depth", "comprehensive analysis",
                "cross-reference", "detailed audit", "scenario analysis"
            ]
            if any(kw in p for kw in complex_keywords) or len(p) > 3000:
                return llm_config.MODEL_PRO

            # Simple triggers
            simple_keywords = [
                "hello", "hi", "greet", "translate", "summarize in 1 sentence", "fix grammar"
            ]
            if any(kw in p for kw in simple_keywords) and len(p) < 150:
                return llm_config.MODEL_FLASH_LITE

        # Default model for medium tasks & general RAG
        return llm_config.DEFAULT_MODEL

    def get_fallback_model(self, current_model: str) -> Optional[str]:
        """
        Determines the fallback model when the current model fails.
        Fallback order: pro -> flash -> flash-lite
        """
        if current_model == llm_config.MODEL_PRO:
            return llm_config.MODEL_FLASH
        elif current_model == llm_config.MODEL_FLASH:
            return llm_config.MODEL_FLASH_LITE
        return None

model_router = ModelRouter()
