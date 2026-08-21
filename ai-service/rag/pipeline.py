from typing import Dict, Any, List
from rag.retriever import KnowledgeRetriever
from rag.prompt import PromptBuilder, FALLBACK_ANSWER
from rag.llm import LLMService

class RAGPipeline:
    """
    RAG Pipeline orchestrating Retrieval -> Source Extraction -> Prompt Formatting -> Generation.
    """
    def __init__(self, top_k: int = 5):
        self.retriever = KnowledgeRetriever(top_k=top_k)
        self.prompt_builder = PromptBuilder()
        self.llm_service = LLMService()

    def run(self, question: str) -> Dict[str, Any]:
        """
        Executes the RAG pipeline for a given user question.

        Returns:
            Dict containing "answer" string and "sources" list of articles.
        """
        # 1. Retrieve top relevant chunks from ChromaDB
        retrieved_items = self.retriever.retrieve(question)

        # 2. Fallback if no relevant chunks found
        if not retrieved_items:
            return {
                "answer": FALLBACK_ANSWER,
                "sources": []
            }

        # 3. Extract and deduplicate source articles from chunk metadata
        sources_map = {}
        for item in retrieved_items:
            meta = item.get("metadata", {})
            slug = meta.get("slug")
            title = meta.get("title")
            category = meta.get("category")

            if slug and title and slug not in sources_map:
                sources_map[slug] = {
                    "title": title,
                    "slug": slug,
                    "category": category if category else None
                }

        sources_list = list(sources_map.values())

        # 4. Build prompt with retrieved context
        prompt = self.prompt_builder.build_rag_prompt(question, retrieved_items)

        # 5. Generate answer using LLM Abstraction Layer
        answer = self.llm_service.generate_response(prompt)

        return {
            "answer": answer,
            "sources": sources_list
        }
