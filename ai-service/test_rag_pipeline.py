import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from rag.prompt import PromptBuilder, FALLBACK_ANSWER
from rag.retriever import KnowledgeRetriever
from rag.llm import LLMService
from rag.pipeline import RAGPipeline

def test_prompt_builder():
    print("Testing PromptBuilder...")
    sample_chunks = [
        {"chunk": "DPP requires disclosure of recycled fiber ratio.", "metadata": {"title": "DPP Guide", "slug": "dpp-guide", "category": "DIGITAL_PRODUCT_PASSPORT"}}
    ]
    prompt = PromptBuilder.build_rag_prompt("What is DPP?", sample_chunks)
    assert "AI Sustainability Compliance Assistant" in prompt
    assert "DPP requires disclosure" in prompt
    assert "Question:" in prompt
    print("[PASS] PromptBuilder test passed!")

def test_llm_service():
    print("Testing LLMService...")
    llm = LLMService()
    prompt = "Context\n-------------------\nChunk 1:\nA Digital Product Passport (DPP) is a digital record storing sustainability data.\n-------------------\n\nQuestion:\nWhat is a Digital Product Passport?\n"
    response = llm.generate_response(prompt)
    assert len(response) > 5
    print(f"[PASS] LLMService response: {response[:60]}...")

def test_rag_pipeline_fallback():
    print("Testing RAGPipeline fallback...")
    pipeline = RAGPipeline(top_k=5)
    # Test question when ChromaDB is empty / has no matches
    res = pipeline.run("Nonexistent random query xyz123987")
    assert "answer" in res
    assert "sources" in res
    print("[PASS] RAGPipeline execution test passed!")

if __name__ == "__main__":
    test_prompt_builder()
    test_llm_service()
    test_rag_pipeline_fallback()
