from pymongo import MongoClient
from utils.config import settings
from rag.chroma import get_knowledge_collection, get_regulations_collection
from rag.chunker import ChunkerService
from rag.embedder import EmbedderService

def sync():
    print("=================================================")
    print("   SYNCING COMPLETE KNOWLEDGE BASE TO CHROMADB")
    print("=================================================\n")

    client = MongoClient(settings.MONGO_URI)
    db = client.get_database("test")

    chunker = ChunkerService(chunk_size=800, chunk_overlap=150)
    embedder = EmbedderService()
    k_collection = get_knowledge_collection()
    r_collection = get_regulations_collection()

    # 1. Sync Knowledge Articles (Articles, Guides, FAQs, Glossary, Case Studies, Checklists)
    col_k = db["knowledgearticles"]
    articles = list(col_k.find({}))
    print(f"Found {len(articles)} Knowledge Base items in MongoDB Atlas!")
    
    total_k_chunks = 0
    for idx, a in enumerate(articles, 1):
        article_id = str(a["_id"])
        title = a.get("title", "")
        category = a.get("category", "")
        content_type = a.get("contentType", "ARTICLE")
        difficulty = a.get("difficulty", "INTERMEDIATE")
        content = a.get("content", "")
        tags_raw = a.get("tags", [])
        tags_str = ", ".join(str(t) for t in tags_raw) if isinstance(tags_raw, list) else str(tags_raw)

        if not content: continue
        chunks = chunker.split_text(content)
        if not chunks: continue
        embeddings = embedder.embed_documents(chunks)
        ids = [f"{article_id}_chunk_{i}" for i in range(len(chunks))]
        metadatas = [
            {
                "articleId": article_id,
                "title": title,
                "category": category,
                "contentType": content_type,
                "difficulty": difficulty,
                "tags": tags_str,
                "collection": "knowledge_hub"
            }
            for i in range(len(chunks))
        ]
        k_collection.add(ids=ids, embeddings=embeddings, documents=chunks, metadatas=metadatas)
        total_k_chunks += len(chunks)
        print(f"  [{idx}/{len(articles)}] Indexed [{content_type}] '{title}' ({len(chunks)} chunks)")

    # 2. Sync Regulations
    col_r = db["regulations"]
    regs = list(col_r.find({}))
    print(f"\nFound {len(regs)} Legal Regulations in MongoDB Atlas!")
    
    total_r_chunks = 0
    for idx, r in enumerate(regs, 1):
        reg_id = str(r["_id"])
        title = r.get("title", "")
        code = r.get("regulationCode", "")
        desc = r.get("summary", "") + "\n\n" + r.get("description", "")
        if not desc: continue
        chunks = chunker.split_text(desc)
        if not chunks: continue
        embeddings = embedder.embed_documents(chunks)
        ids = [f"reg_{reg_id}_chunk_{i}" for i in range(len(chunks))]
        metadatas = [
            {
                "articleId": reg_id,
                "title": f"{title} ({code})",
                "regulationCode": code,
                "region": r.get("region", "GLOBAL"),
                "collection": "regulations"
            }
            for i in range(len(chunks))
        ]
        r_collection.add(ids=ids, embeddings=embeddings, documents=chunks, metadatas=metadatas)
        total_r_chunks += len(chunks)
        print(f"  [{idx}/{len(regs)}] Indexed Legal Regulation '{title} ({code})' ({len(chunks)} chunks)")

    print(f"\n🎉 FULL SYNC COMPLETE!")
    print(f"   • Total Knowledge Base Items: {len(articles)} ({total_k_chunks} vector chunks in 'knowledge_hub')")
    print(f"   • Total Legal Regulations: {len(regs)} ({total_r_chunks} vector chunks in 'regulations')")

if __name__ == "__main__":
    sync()
