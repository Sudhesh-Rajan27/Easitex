from typing import Optional
from services.llm.base import BaseLLMProvider
from services.llm.gemini import GeminiLLMProvider

_provider_instance: Optional[BaseLLMProvider] = None

def get_llm_provider() -> BaseLLMProvider:
    """
    Factory function returning the singleton LLM provider instance.
    """
    global _provider_instance
    if _provider_instance is None:
        _provider_instance = GeminiLLMProvider()
    return _provider_instance

async def generateResponse(
    prompt: str,
    systemPrompt: Optional[str] = None,
    context: Optional[str] = None,
    taskType: Optional[str] = None
) -> str:
    """
    Public entry point for LLM completions.
    Caller never specifies the model directly.
    """
    provider = get_llm_provider()
    return await provider.generate_response(
        prompt=prompt,
        system_prompt=systemPrompt,
        context=context,
        task_type=taskType
    )
