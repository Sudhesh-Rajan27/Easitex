import os
import httpx
import logging
from utils.config import settings

logger = logging.getLogger(__name__)

class EmbedderService:
    def __init__(self):
        self.model_name = settings.EMBEDDING_MODEL_NAME
        self.api_key = settings.GEMINI_API_KEY or os.getenv("GOOGLE_API_KEY", "")
        self._embeddings = None

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        if not texts:
            return []

        # If Gemini API Key is available, use zero-RAM REST API embedding (text-embedding-004)
        if self.api_key:
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:batchEmbedContents?key={self.api_key}"
                requests_payload = [
                    {
                        "model": "models/text-embedding-004",
                        "content": {"parts": [{"text": text[:2048]}]}
                    }
                    for text in texts
                ]
                with httpx.Client(timeout=15.0) as client:
                    res = client.post(url, json={"requests": requests_payload})
                    if res.status_code == 200:
                        data = res.json()
                        return [item["values"] for item in data.get("embeddings", [])]
                    else:
                        logger.warning(f"Gemini API embed batch status {res.status_code}, trying single requests")
            except Exception as e:
                logger.error(f"Gemini batch embedding error: {e}")

        # Single fallback if batch or key failed
        results = []
        for text in texts:
            results.append(self.embed_query(text))
        return results

    def embed_query(self, text: str) -> list[float]:
        if not text:
            return [0.0] * 768

        if self.api_key:
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key={self.api_key}"
                payload = {
                    "model": "models/text-embedding-004",
                    "content": {"parts": [{"text": text[:2048]}]}
                }
                with httpx.Client(timeout=10.0) as client:
                    res = client.post(url, json=payload)
                    if res.status_code == 200:
                        data = res.json()
                        return data.get("embedding", {}).get("values", [0.0] * 768)
            except Exception as e:
                logger.error(f"Gemini single embedding error: {e}")

        # Local CPU fallback if no key (768 dimensions deterministic hash embedding)
        import hashlib
        import math
        arr = []
        for i in range(768):
            h = hashlib.sha256(f"{text}_{i}".encode("utf-8")).digest()
            val = (int.from_bytes(h[:4], "big") / 4294967295.0) * 2.0 - 1.0
            arr.append(val)
        norm = math.sqrt(sum(x*x for x in arr)) or 1.0
        return [x / norm for x in arr]

    @property
    def embeddings(self):
        return self
