from typing import List, Dict, Any
from rag.chroma import get_knowledge_collection, get_regulations_collection
from rag.embedder import EmbedderService

class KnowledgeRetriever:
    def __init__(self, top_k: int = 5):
        self.top_k = top_k
        self.embedder = EmbedderService()

    def retrieve(self, question: str, search_regulations: bool = True) -> List[Dict[str, Any]]:
        """
        Retrieves top K relevant text chunks from ChromaDB (knowledge_hub and regulations collections)
        for a given user question.

        Returns:
            List[Dict]: Each item contains "chunk", "metadata", "score" (distance), and "collection".
        """
        retrieved_items = []
        query_embedding = self.embedder.embed_query(question)

        # 1. Search Knowledge Hub
        k_collection = get_knowledge_collection()
        if k_collection.count() > 0:
            results = k_collection.query(
                query_embeddings=[query_embedding],
                n_results=self.top_k,
                include=["documents", "metadatas", "distances"]
            )
            if results and results.get("documents") and len(results["documents"]) > 0:
                docs = results["documents"][0]
                metas = results["metadatas"][0] if results.get("metadatas") else [{}] * len(docs)
                distances = results["distances"][0] if results.get("distances") else [0.0] * len(docs)

                for doc, meta, dist in zip(docs, metas, distances):
                    meta_copy = dict(meta) if meta else {}
                    meta_copy["collection"] = "knowledge_hub"
                    retrieved_items.append({
                        "chunk": doc,
                        "metadata": meta_copy,
                        "score": dist
                    })

        # 2. Search Regulations Collection
        if search_regulations:
            r_collection = get_regulations_collection()
            if r_collection.count() > 0:
                r_results = r_collection.query(
                    query_embeddings=[query_embedding],
                    n_results=self.top_k,
                    include=["documents", "metadatas", "distances"]
                )
                if r_results and r_results.get("documents") and len(r_results["documents"]) > 0:
                    docs = r_results["documents"][0]
                    metas = r_results["metadatas"][0] if r_results.get("metadatas") else [{}] * len(docs)
                    distances = r_results["distances"][0] if r_results.get("distances") else [0.0] * len(docs)

                    for doc, meta, dist in zip(docs, metas, distances):
                        meta_copy = dict(meta) if meta else {}
                        meta_copy["collection"] = "regulations"
                        retrieved_items.append({
                            "chunk": doc,
                            "metadata": meta_copy,
                            "score": dist
                        })

        # Sort combined items by similarity score (ascending distance) and take top_k
        retrieved_items.sort(key=lambda x: x["score"])
        return retrieved_items[:self.top_k]
