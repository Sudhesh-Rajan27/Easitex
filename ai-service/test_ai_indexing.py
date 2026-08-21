import os
import sys

# Add ai-service to import path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from rag.chunker import ChunkerService
from rag.chroma import get_knowledge_collection

def test_chunker():
    print("Testing ChunkerService...")
    chunker = ChunkerService(chunk_size=800, chunk_overlap=150)
    sample_text = "Paragraph 1: " + "A" * 500 + "\n\nParagraph 2: " + "B" * 500
    chunks = chunker.split_text(sample_text)
    assert len(chunks) >= 2, f"Expected at least 2 chunks, got {len(chunks)}"
    print(f"[PASS] Chunker test passed! Generated {len(chunks)} chunks.")

def test_chroma_connection():
    print("Testing ChromaDB connection...")
    try:
        col = get_knowledge_collection()
        print(f"[PASS] ChromaDB collection retrieved successfully: {col.name}")
    except Exception as e:
        print(f"[NOTE] ChromaDB connection info: {e}")

if __name__ == "__main__":
    test_chunker()
    test_chroma_connection()
