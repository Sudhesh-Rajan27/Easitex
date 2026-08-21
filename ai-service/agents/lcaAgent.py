from typing import Dict, Any, List, Optional
from rag.retriever import KnowledgeRetriever
from prompts.lca_prompt import build_lca_prompt
from services.llm.provider import generateResponse


class LCAAgent:
    """
    LCA Agent for Life Cycle Assessment data — carbon footprint, water usage,
    energy consumption, waste generation, and environmental impact ratings.
    Uses agent-specific LCA prompt template.
    """

    def __init__(self):
        self.retriever = KnowledgeRetriever(top_k=5)

    async def run(
        self,
        question: str,
        user_role: str,
        company_context: Optional[str] = None,
        chat_history: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:

        retrieved_items = self.retriever.retrieve(question, search_regulations=True)

        prompt = build_lca_prompt(
            question=question,
            retrieved_items=retrieved_items,
            company_context=company_context if user_role in ["COMPANY", "ADMIN"] else None,
            chat_history=chat_history,
        )

        answer = await generateResponse(prompt=prompt, taskType="medium")

        sources = []
        for item in retrieved_items:
            meta = item.get("metadata", {})
            title = meta.get("title") or "LCA Methodology Document"
            coll = meta.get("collection", "knowledge_hub")
            sources.append({"title": title, "collection": coll})

        return {"answer": answer, "sources": sources, "agent": "LCAAgent"}


lca_agent = LCAAgent()
