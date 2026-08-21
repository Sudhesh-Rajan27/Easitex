import chromadb
from utils.config import settings

_chroma_client = None

def get_chroma_client():
    global _chroma_client
    if _chroma_client is None:
        if settings.CHROMA_API_KEY:
            try:
                _chroma_client = chromadb.CloudClient(
                    api_key=settings.CHROMA_API_KEY,
                    tenant=settings.CHROMA_TENANT,
                    database=settings.CHROMA_DATABASE
                )
            except Exception as e:
                print(f"⚠️ Could not connect to Chroma CloudClient ({e}), falling back to PersistentClient...")
                _chroma_client = chromadb.PersistentClient(path="./chroma_db")
        else:
            _chroma_client = chromadb.PersistentClient(path="./chroma_db")
            
    return _chroma_client

def get_knowledge_collection():
    client = get_chroma_client()
    return client.get_or_create_collection(
        name="knowledge_hub",
        metadata={"hnsw:space": "cosine"}
    )

def get_regulations_collection():
    client = get_chroma_client()
    return client.get_or_create_collection(
        name="regulations",
        metadata={"hnsw:space": "cosine"}
    )
