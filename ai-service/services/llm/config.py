import os
from dotenv import load_dotenv

load_dotenv()

class LLMConfig:
    """
    Centralized configuration parameters for LLM Provider Layer.
    """
    GEMINI_API_KEY: str = os.getenv(
        "GEMINI_API_KEY",
        os.getenv("GOOGLE_API_KEY", "")
    )

    # Active & Verified Working Gemini Models
    MODEL_FLASH_LITE: str = "gemini-flash-lite-latest"
    MODEL_FLASH: str = "gemini-2.5-flash"
    MODEL_PRO: str = "gemini-flash-latest"

    DEFAULT_MODEL: str = os.getenv("GEMINI_DEFAULT_MODEL", MODEL_FLASH)

    # Retry & Timeout Configuration
    MAX_RETRIES: int = int(os.getenv("LLM_MAX_RETRIES", "4"))
    INITIAL_RETRY_DELAY: float = 1.0  # Exponential backoff 1s, 2s, 4s, 8s
    TIMEOUT: float = float(os.getenv("LLM_TIMEOUT", "30.0"))  # 30 seconds

    # Generation Hyperparameters
    TEMPERATURE: float = float(os.getenv("LLM_TEMPERATURE", "0.2"))
    TOP_P: float = float(os.getenv("LLM_TOP_P", "0.95"))
    TOP_K: int = int(os.getenv("LLM_TOP_K", "40"))
    MAX_OUTPUT_TOKENS: int = int(os.getenv("LLM_MAX_OUTPUT_TOKENS", "2048"))

llm_config = LLMConfig()
