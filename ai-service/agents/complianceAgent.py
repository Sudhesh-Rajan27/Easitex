from typing import Dict, Any, List, Optional
from rag.retriever import KnowledgeRetriever
from prompts.compliance_prompt import build_compliance_prompt
from services.llm.provider import generateResponse


class ComplianceAgent:
    """
    Compliance Agent for company-specific compliance score analysis,
    assessment gaps, missing requirements, and improvement recommendations.
    Uses agent-specific compliance prompt template.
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

        if user_role not in ["COMPANY", "ADMIN"]:
            return {
                "answer": (
                    "Company compliance analysis is only available for COMPANY accounts. "
                    "Please log in as a company user to access your personalised compliance status and dashboard."
                ),
                "sources": [],
                "agent": "ComplianceAgent",
            }

        retrieved_items = self.retriever.retrieve(question, search_regulations=True)

        prompt = build_compliance_prompt(
            question=question,
            retrieved_items=retrieved_items,
            company_context=company_context,
            chat_history=chat_history,
        )

        answer = await generateResponse(prompt=prompt, taskType="medium")

        sources = []
        for item in retrieved_items:
            meta = item.get("metadata", {})
            title = meta.get("title") or meta.get("regulationCode") or "Regulatory Standard"
            coll = meta.get("collection", "regulations")
            sources.append({"title": title, "collection": coll})

        return {"answer": answer, "sources": sources, "agent": "ComplianceAgent"}


compliance_agent = ComplianceAgent()
