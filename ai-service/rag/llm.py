import os
from utils.config import settings

class LLMService:
    """
    Abstraction layer for LLM Providers (OpenAI, Gemini, Fallback).
    Allows swapping providers via environment configuration without changing the RAG pipeline.
    """
    def __init__(self):
        self.provider = settings.LLM_PROVIDER.lower()

    def generate_response(self, prompt: str) -> str:
        """
        Generates text response from the configured LLM provider.
        """
        if self.provider == "openai" and settings.OPENAI_API_KEY:
            return self._generate_openai(prompt)
        elif self.provider == "gemini" and (settings.GEMINI_API_KEY or os.getenv("GOOGLE_API_KEY")):
            return self._generate_gemini(prompt)
        else:
            # Fallback to local / mock / auto provider if keys are not present
            return self._generate_fallback(prompt)

    def _generate_openai(self, prompt: str) -> str:
        try:
            from langchain_openai import ChatOpenAI
            llm = ChatOpenAI(
                api_key=settings.OPENAI_API_KEY,
                model_name=settings.OPENAI_MODEL_NAME,
                temperature=0.0
            )
            response = llm.invoke(prompt)
            return response.content
        except Exception as e:
            print(f"⚠️ OpenAI generation error ({e}). Using fallback.")
            return self._generate_fallback(prompt)

    def _generate_gemini(self, prompt: str) -> str:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            api_key = settings.GEMINI_API_KEY or os.getenv("GOOGLE_API_KEY")
            llm = ChatGoogleGenerativeAI(
                google_api_key=api_key,
                model=settings.GEMINI_MODEL_NAME,
                temperature=0.0
            )
            response = llm.invoke(prompt)
            return response.content
        except Exception as e:
            try:
                import google.generativeai as genai
                api_key = settings.GEMINI_API_KEY or os.getenv("GOOGLE_API_KEY")
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel(settings.GEMINI_MODEL_NAME)
                response = model.generate_content(prompt)
                return response.text
            except Exception as e2:
                print(f"⚠️ Gemini generation error ({e2}). Using fallback.")
                return self._generate_fallback(prompt)

    def _generate_fallback(self, prompt: str) -> str:
        """
        Smart fallback that extracts the direct answer from the prompt context
        when external LLM API keys are not configured.
        """
        if "Context\n-------------------" in prompt:
            parts = prompt.split("-------------------")
            if len(parts) >= 2:
                context_content = parts[1].strip()
                if context_content:
                    # Synthesize a clean answer from the context
                    lines = [line.strip() for line in context_content.split("\n") if line.strip() and not line.startswith("Chunk")]
                    summary = " ".join(lines[:6])
                    if summary:
                        return f"Based on the Knowledge Hub: {summary}"
        return "I'm unable to answer this using the current Knowledge Hub."
