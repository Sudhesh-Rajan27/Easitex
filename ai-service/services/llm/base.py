from abc import ABC, abstractmethod
from typing import Optional, List, Dict, Any

class BaseLLMProvider(ABC):
    """
    Abstract interface for vendor-agnostic LLM operations.
    """

    @abstractmethod
    async def generate_response(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None
    ) -> str:
        """
        Generates a text completion for the given prompt and system prompt.
        """
        pass
