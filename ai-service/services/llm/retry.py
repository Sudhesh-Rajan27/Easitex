import asyncio
import logging
from typing import Callable, Any, Tuple
import httpx
from services.llm.config import llm_config

logger = logging.getLogger(__name__)

class RetryService:
    """
    Automatic retry service implementing Exponential Backoff.
    Retries strictly on 429 (Resource Exhausted), 503 (Service Unavailable), and Network Timeouts.
    """

    @staticmethod
    def is_retryable_error(exc: Exception) -> Tuple[bool, str]:
        if isinstance(exc, (httpx.TimeoutException, httpx.ConnectError, httpx.NetworkError)):
            return True, "Network Timeout or Connection Error"

        if isinstance(exc, httpx.HTTPStatusError):
            status = exc.response.status_code
            if status == 429:
                return True, "429 RESOURCE_EXHAUSTED"
            if status == 503:
                return True, "503 Service Unavailable"

        err_msg = str(exc).lower()
        if "429" in err_msg or "resource_exhausted" in err_msg or "rate limit" in err_msg:
            return True, "429 RESOURCE_EXHAUSTED"
        if "503" in err_msg or "service unavailable" in err_msg:
            return True, "503 Service Unavailable"
        if "timeout" in err_msg:
            return True, "Network Timeout"

        return False, str(exc)

    async def execute_with_retry(self, func: Callable, *args, **kwargs) -> Any:
        max_retries = llm_config.MAX_RETRIES
        delay = llm_config.INITIAL_RETRY_DELAY

        last_exception = None

        for attempt in range(1, max_retries + 1):
            try:
                return await func(*args, **kwargs)
            except Exception as exc:
                last_exception = exc
                is_retryable, reason = self.is_retryable_error(exc)

                if not is_retryable or attempt == max_retries:
                    logger.warning(
                        f"Attempt {attempt}/{max_retries} failed ({reason}). "
                        f"{'No more retries.' if attempt == max_retries else 'Non-retryable error.'}"
                    )
                    raise exc

                logger.info(
                    f"Attempt {attempt}/{max_retries} failed ({reason}). Retrying in {delay} seconds..."
                )
                await asyncio.sleep(delay)
                delay *= 2  # Exponential backoff (1s -> 2s -> 4s -> 8s)

        raise last_exception

retry_service = RetryService()
