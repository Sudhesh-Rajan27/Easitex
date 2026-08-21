from typing import Dict, Any, List, Optional
from rag.retriever import KnowledgeRetriever
from prompts.action_plan_prompt import build_action_plan_prompt
from services.llm.provider import generateResponse


class ActionPlanAgent:
    """
    Action Plan Agent for 90-day compliance roadmap guidance,
    pending tasks, priorities, and milestone explanations.
    Uses agent-specific action plan prompt template.
    """

    def __init__(self):
        self.retriever = KnowledgeRetriever(top_k=3)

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
                    "Action Plan tracking is available exclusively for COMPANY accounts. "
                    "Please log in as a company user to view your 90-Day Compliance Roadmap."
                ),
                "sources": [],
                "agent": "ActionPlanAgent",
            }

        retrieved_items = self.retriever.retrieve(question, search_regulations=True)

        prompt = build_action_plan_prompt(
            question=question,
            retrieved_items=retrieved_items,
            company_context=company_context,
            chat_history=chat_history,
        )

        answer = await generateResponse(prompt=prompt, taskType="medium")

        sources = []
        for item in retrieved_items:
            meta = item.get("metadata", {})
            title = meta.get("title") or "Action Plan Standard"
            coll = meta.get("collection", "knowledge_hub")
            sources.append({"title": title, "collection": coll})

        return {"answer": answer, "sources": sources, "agent": "ActionPlanAgent"}


action_plan_agent = ActionPlanAgent()
