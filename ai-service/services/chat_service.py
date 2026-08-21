from rag.pipeline import RAGPipeline

class ChatService:
    def __init__(self):
        self.pipeline = RAGPipeline(top_k=5)

    def answer_question(self, question: str) -> dict:
        """
        Processes user question through the RAG Pipeline.
        """
        result = self.pipeline.run(question)
        return {
            "success": True,
            "data": result
        }

chat_service = ChatService()
