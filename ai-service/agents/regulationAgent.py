from typing import Dict, Any, List, Optional
from rag.chroma import get_regulations_collection
from rag.embedder import EmbedderService
from prompts.regulation_prompt import build_regulation_prompt
from services.llm.provider import generateResponse


class RegulationAgent:
    """
    Regulation Agent — answers questions about ESPR, CSRD, DPP, GOTS,
    OEKO-TEX, FTC Textile Rules, UK EPR, and all regulatory standards.

    Unlike the KnowledgeAgent, this agent queries ONLY the regulations
    ChromaDB collection for maximum precision on legal questions.
    """

    def __init__(self):
        self.embedder = EmbedderService()
        self.top_k = 6  # Regulations need more context chunks

    def _retrieve_regulations(self, question: str) -> List[Dict[str, Any]]:
        """
        Queries only the regulations ChromaDB collection.
        Falls back gracefully if collection is unavailable.
        """
        try:
            collection = get_regulations_collection()
            if collection.count() == 0:
                return []

            query_embedding = self.embedder.embed_query(question)
            results = collection.query(
                query_embeddings=[query_embedding],
                n_results=self.top_k,
                include=["documents", "metadatas", "distances"],
            )

            if not results or not results.get("documents"):
                return []

            items = []
            docs = results["documents"][0]
            metas = results.get("metadatas", [[{}] * len(docs)])[0]
            distances = results.get("distances", [[0.0] * len(docs)])[0]

            for doc, meta, dist in zip(docs, metas, distances):
                meta_copy = dict(meta) if meta else {}
                meta_copy["collection"] = "regulations"
                items.append({"chunk": doc, "metadata": meta_copy, "score": dist})

            # Sort by relevance (ascending distance)
            items.sort(key=lambda x: x["score"])
            return items

        except Exception:
            return []

    async def run(
        self,
        question: str,
        user_role: str,
        company_context: Optional[str] = None,
        chat_history: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:

        # Retrieve from regulations collection only
        retrieved_items = self._retrieve_regulations(question)

        # Build regulation-specific prompt
        prompt = build_regulation_prompt(
            question=question,
            retrieved_items=retrieved_items,
            company_context=company_context if user_role in ["COMPANY", "ADMIN"] else None,
            chat_history=chat_history,
        )

        answer = await generateResponse(prompt=prompt, taskType="medium")

        sources = []
        for item in retrieved_items:
            meta = item.get("metadata", {})
            title = (
                meta.get("regulationCode")
                or meta.get("name")
                or meta.get("title")
                or "Regulatory Standard"
            )
            sources.append({"title": title, "collection": "regulations"})

        return {
            "answer": answer,
            "sources": sources,
            "agent": "RegulationAgent",
        }


regulation_agent = RegulationAgent()
