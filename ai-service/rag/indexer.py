"""
rag/indexer.py
Knowledge Hub RAG indexer (Phase 9)
─────────────────────────────────────────────────────────────────────────────
Responsibilities:
  - Fetch article content from MongoDB (source of truth)
  - Enforce PUBLISHED-only indexing rule
  - Chunk text → embed with BAAI/bge-small-en-v1.5 → upsert into ChromaDB
  - Attach Phase 9-compliant metadata to every chunk
  - Remove old chunks before re-indexing (idempotency)
─────────────────────────────────────────────────────────────────────────────
"""

from bson import ObjectId
from pymongo import MongoClient
from utils.config import settings
from rag.chroma import get_knowledge_collection
from rag.chunker import ChunkerService
from rag.embedder import EmbedderService


class IndexerService:
    def __init__(self):
        self.chunker       = ChunkerService(chunk_size=800, chunk_overlap=150)
        self.embedder      = EmbedderService()
        self.mongo_client  = None

    # ── MongoDB helpers ────────────────────────────────────────────────────

    def _get_db(self):
        if self.mongo_client is None:
            self.mongo_client = MongoClient(settings.MONGO_URI)
        try:
            return self.mongo_client.get_default_database()
        except Exception:
            return self.mongo_client["test"]

    def _update_rag_status(self, article_id: str, status: str):
        """Update ragStatus + ragUpdatedAt in MongoDB after index operation."""
        try:
            from datetime import datetime, timezone
            db = self._get_db()
            db["knowledgearticles"].update_one(
                {"_id": ObjectId(article_id) if ObjectId.is_valid(article_id) else article_id},
                {"$set": {"ragStatus": status, "ragUpdatedAt": datetime.now(timezone.utc)}}
            )
        except Exception as e:
            print(f"[RAG] ⚠️ Could not update ragStatus for {article_id}: {e}")

    def get_article_from_db(self, article_id: str):
        """
        Fetch article from MongoDB. Tries the three possible collection names
        Mongoose may have used (lowercase, exact-case, snake_case).
        """
        try:
            db = self._get_db()

            query = {}
            if ObjectId.is_valid(article_id):
                query = {"$or": [{"_id": ObjectId(article_id)}, {"_id": article_id}]}
            else:
                query = {"_id": article_id}

            for collection_name in ("knowledgearticles", "KnowledgeArticle", "knowledge_articles"):
                article = db[collection_name].find_one(query)
                if article:
                    return article

            return None
        except Exception as e:
            print(f"[RAG] ❌ DB lookup error for article {article_id}: {e}")
            return None

    # ── Public API ─────────────────────────────────────────────────────────

    def index_article(self, article_id: str) -> dict:
        """
        Index a Knowledge Hub article into ChromaDB.
        Only PUBLISHED articles are indexed.
        """
        article = self.get_article_from_db(article_id)
        if not article:
            return {
                "success": False,
                "message": f"Article {article_id} not found in MongoDB."
            }

        # ── Phase 9 Rule: only PUBLISHED content enters RAG ───────────────
        status = article.get("status", "")
        # Support both new status field and legacy published boolean
        is_published = (status == "PUBLISHED") or (
            status == "" and article.get("published", False) is True
        )
        if not is_published:
            self._update_rag_status(article_id, "FAILED")
            return {
                "success": False,
                "message": f"Article {article_id} is not PUBLISHED. Status: '{status}'. Skipping indexing."
            }

        content = article.get("content", "").strip()
        if not content:
            self._update_rag_status(article_id, "FAILED")
            return {
                "success": False,
                "message": f"Article {article_id} has no content to index."
            }

        # 1. Chunk
        chunks = self.chunker.split_text(content)
        if not chunks:
            self._update_rag_status(article_id, "FAILED")
            return {
                "success": False,
                "message": f"No chunks generated for article {article_id}."
            }

        # 2. Prepare metadata — ChromaDB requires all primitive types
        tags_raw = article.get("tags", [])
        tags_str = ", ".join(str(t) for t in tags_raw) if isinstance(tags_raw, list) else str(tags_raw or "")

        author_raw  = article.get("authorId") or article.get("author")
        author_str  = str(author_raw) if author_raw else ""

        pub_raw     = article.get("publishedAt")
        pub_str     = pub_raw.isoformat() if hasattr(pub_raw, "isoformat") else str(pub_raw or "")

        version_val = int(article.get("version", 1))

        # Extract source attribution for Phase 11
        sources = article.get("sources", [])
        source_type = ""
        source_name = ""
        source_url = ""
        source_pub_date = ""

        if isinstance(sources, list) and len(sources) > 0:
            first_source = sources[0]
            if isinstance(first_source, dict):
                source_type = str(first_source.get("sourceType", ""))
                source_name = str(first_source.get("name", ""))
                source_url = str(first_source.get("url", ""))
                pub_date = first_source.get("publicationDate", "")
                source_pub_date = pub_date.isoformat() if hasattr(pub_date, "isoformat") else str(pub_date or "")

        # 3. Embed
        embeddings = self.embedder.embed_documents(chunks)

        # 4. Remove old vectors (idempotency — no stale chunks remain)
        self.delete_article_index(article_id)

        # 5. Insert into ChromaDB with Phase 9 metadata schema + Phase 11 source metadata
        collection = get_knowledge_collection()
        ids = [f"{article_id}_chunk_{i}" for i in range(len(chunks))]

        # Check author's contribution status to tag origin
        content_origin = "easitex_expert"
        if author_str:
            try:
                user = db["users"].find_one({"_id": ObjectId(author_str) if ObjectId.is_valid(author_str) else author_str})
                if user and user.get("canContribute", False):
                    content_origin = "verified_contributor"
            except Exception:
                pass

        metadatas = [
            {
                # ── Identity ──────────────────────────────────
                "articleId":   str(article_id),
                "contentId":   str(article_id),
                "title":       str(article.get("title", "")),
                "slug":        str(article.get("slug", "")),
                # ── Classification ────────────────────────────
                "contentType": str(article.get("contentType", "EDUCATIONAL_ARTICLE")),
                "category":    str(article.get("category", "")),
                "tags":        tags_str,
                "contentOrigin": content_origin,
                # ── Lifecycle ─────────────────────────────────
                "status":      "PUBLISHED",
                "version":     version_val,
                "publishedAt": pub_str,
                # ── Chunk info ────────────────────────────────
                "chunkIndex":  i,
                "chunkTotal":  len(chunks),
                # ── Source tag (for AI attribution) ───────────
                "source":      "knowledge_hub",
                "documentType": "knowledge_hub",
                "author":      author_str,
                # ── Source Attribution metadata (Phase 11) ────
                "sourceType":   source_type,
                "sourceName":   source_name,
                "sourceUrl":    source_url,
                "publicationDate": source_pub_date,
            }
            for i in range(len(chunks))
        ]


        collection.add(
            ids=ids,
            embeddings=embeddings,
            documents=chunks,
            metadatas=metadatas
        )

        # 6. Update ragStatus → INDEXED in MongoDB
        self._update_rag_status(article_id, "INDEXED")

        return {
            "success": True,
            "message": f"Successfully indexed article {article_id}.",
            "data": {
                "articleId":   str(article_id),
                "chunksCount": len(chunks),
                "version":     version_val,
            }
        }

    def reindex_article(self, article_id: str) -> dict:
        """
        Re-index an updated article.
        Deletes existing vectors then regenerates chunks and embeddings.
        """
        return self.index_article(article_id)

    def delete_article_index(self, article_id: str) -> dict:
        """
        Delete all ChromaDB vectors for article_id.
        Called when an article is archived or deleted.
        """
        try:
            collection = get_knowledge_collection()
            collection.delete(where={"articleId": str(article_id)})
            return {
                "success": True,
                "message": f"Successfully removed index for article {article_id}."
            }
        except Exception as e:
            # ChromaDB returns an error if no matching documents exist — that's fine
            return {
                "success": True,
                "message": f"Index deletion for article {article_id} completed ({e})."
            }
