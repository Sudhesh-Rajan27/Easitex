"""
rag/regulation_indexer.py
Regulation Center RAG indexer (Phase 10)
─────────────────────────────────────────────────────────────────────────────
Responsibilities:
  - Fetch regulation content from MongoDB (source of truth)
  - Enforce PUBLISHED-only indexing rule (publicationStatus == PUBLISHED)
  - Build text from title, shortTitle, description, requirements[]
  - Chunk text -> embed with BAAI/bge-small-en-v1.5 -> upsert into ChromaDB
  - Attach Phase 10-compliant metadata to every chunk
  - Remove old chunks before re-indexing (idempotency)

Architecture:
  MongoDB
     |
     |  Published Regulation
     v
  regulation_indexer.py
     |
     v  Text chunking
  ChunkerService
     |
     v  Embedding
  EmbedderService
     |
     v  ChromaDB `regulations` collection
─────────────────────────────────────────────────────────────────────────────
"""

from bson import ObjectId
from pymongo import MongoClient
from utils.config import settings
from rag.chroma import get_regulations_collection
from rag.chunker import ChunkerService
from rag.embedder import EmbedderService


class RegulationIndexerService:
    def __init__(self):
        self.chunker      = ChunkerService(chunk_size=800, chunk_overlap=150)
        self.embedder     = EmbedderService()
        self.mongo_client = None

    # ── MongoDB helpers ────────────────────────────────────────────────────

    def _get_db(self):
        if self.mongo_client is None:
            self.mongo_client = MongoClient(settings.MONGO_URI)
        try:
            return self.mongo_client.get_default_database()
        except Exception:
            return self.mongo_client["test"]

    def _update_rag_status(self, regulation_id: str, status: str):
        """Update ragStatus + ragUpdatedAt in MongoDB after index operation."""
        try:
            from datetime import datetime, timezone
            db = self._get_db()
            oid = ObjectId(regulation_id) if ObjectId.is_valid(regulation_id) else regulation_id
            db["regulations"].update_one(
                {"_id": oid},
                {"$set": {"ragStatus": status, "ragUpdatedAt": datetime.now(timezone.utc)}}
            )
        except Exception as e:
            print(f"[RAG-Reg] Warning: Could not update ragStatus for {regulation_id}: {e}")

    def _get_regulation_from_db(self, regulation_id: str):
        """
        Fetch regulation from MongoDB.
        Tries standard collection name variants.
        """
        try:
            db = self._get_db()
            query = {}
            if ObjectId.is_valid(regulation_id):
                query = {"$or": [{"_id": ObjectId(regulation_id)}, {"_id": regulation_id}]}
            else:
                query = {"_id": regulation_id}

            for collection_name in ("regulations", "Regulation"):
                reg = db[collection_name].find_one(query)
                if reg:
                    return reg

            return None
        except Exception as e:
            print(f"[RAG-Reg] DB lookup error for regulation {regulation_id}: {e}")
            return None

    def _build_index_text(self, regulation: dict) -> str:
        """
        Construct the text to be chunked and embedded.
        Combines: title, shortTitle, summary, description, and requirement descriptions.
        This gives the AI meaningful context chunks covering the full regulation.
        """
        parts = []

        title = regulation.get("title", "")
        short_title = regulation.get("shortTitle", "")
        regulation_code = regulation.get("regulationCode", "")

        parts.append(f"Regulation: {regulation_code}")
        parts.append(f"Title: {title}")
        if short_title:
            parts.append(f"Also known as: {short_title}")

        jurisdiction = regulation.get("jurisdiction", "")
        reg_type = regulation.get("regulationType", "")
        if jurisdiction:
            parts.append(f"Jurisdiction: {jurisdiction}")
        if reg_type:
            parts.append(f"Type: {reg_type}")

        summary = regulation.get("summary", "").strip()
        if summary:
            parts.append(f"\nSummary:\n{summary}")

        description = regulation.get("description", "").strip()
        if description:
            parts.append(f"\nDescription:\n{description}")

        # Structured requirements
        requirements = regulation.get("requirements", [])
        if requirements:
            parts.append("\nRequirements:")
            for i, req in enumerate(requirements, 1):
                req_title = req.get("title", f"Requirement {i}")
                req_desc = req.get("description", "")
                req_applicability = req.get("applicability", "")
                req_mandatory = req.get("mandatory", True)

                req_text = f"\n{i}. {req_title}"
                if req_desc:
                    req_text += f"\n   {req_desc}"
                if req_applicability:
                    req_text += f"\n   Applies to: {req_applicability}"
                if not req_mandatory:
                    req_text += "\n   (Recommended, not mandatory)"
                parts.append(req_text)

        # Applicability
        applicability = regulation.get("applicability", {})
        if applicability:
            app_parts = []
            if applicability.get("industries"):
                app_parts.append(f"Industries: {', '.join(applicability['industries'])}")
            if applicability.get("productCategories"):
                app_parts.append(f"Product categories: {', '.join(applicability['productCategories'])}")
            if applicability.get("regions"):
                app_parts.append(f"Regions: {', '.join(applicability['regions'])}")
            if applicability.get("conditions"):
                app_parts.append(f"Conditions: {'; '.join(applicability['conditions'])}")
            if app_parts:
                parts.append(f"\nApplicability:\n" + "\n".join(app_parts))

        return "\n".join(parts)

    # ── Public API ─────────────────────────────────────────────────────────

    def index_regulation(self, regulation_id: str) -> dict:
        """
        Index a published regulation into the ChromaDB `regulations` collection.
        Only regulations with publicationStatus == PUBLISHED are indexed.
        """
        regulation = self._get_regulation_from_db(regulation_id)
        if not regulation:
            return {
                "success": False,
                "message": f"Regulation {regulation_id} not found in MongoDB."
            }

        # Enforce PUBLISHED-only rule
        pub_status = regulation.get("publicationStatus", "")
        if pub_status != "PUBLISHED":
            self._update_rag_status(regulation_id, "FAILED")
            return {
                "success": False,
                "message": f"Regulation {regulation_id} is not PUBLISHED (status: '{pub_status}'). Skipping."
            }

        # Build text for chunking
        index_text = self._build_index_text(regulation)
        if not index_text.strip():
            self._update_rag_status(regulation_id, "FAILED")
            return {
                "success": False,
                "message": f"Regulation {regulation_id} produced no indexable text."
            }

        # 1. Chunk
        chunks = self.chunker.split_text(index_text)
        if not chunks:
            self._update_rag_status(regulation_id, "FAILED")
            return {
                "success": False,
                "message": f"No chunks generated for regulation {regulation_id}."
            }

        # 2. Prepare metadata (all primitive types — ChromaDB requirement)
        affected_areas_raw = regulation.get("affectedAreas", [])
        affected_areas_str = ", ".join(str(a) for a in affected_areas_raw) if isinstance(affected_areas_raw, list) else str(affected_areas_raw or "")

        industries_raw = regulation.get("industries", [])
        industries_str = ", ".join(str(i) for i in industries_raw) if isinstance(industries_raw, list) else str(industries_raw or "")

        tags_raw = regulation.get("tags", [])
        tags_str = ", ".join(str(t) for t in tags_raw) if isinstance(tags_raw, list) else str(tags_raw or "")

        source = regulation.get("source") or {}
        source_name = str(source.get("name", "") or "")
        source_url  = str(source.get("url", "") or "")

        version_val = int(regulation.get("version", 1))

        eff_date = regulation.get("effectiveDate")
        eff_date_str = eff_date.isoformat() if hasattr(eff_date, "isoformat") else str(eff_date or "")

        # 3. Embed
        embeddings = self.embedder.embed_documents(chunks)

        # 4. Remove old vectors first (idempotency — prevents stale chunks)
        self.delete_regulation_index(regulation_id)

        # 5. Insert into ChromaDB with Phase 10 metadata schema
        collection = get_regulations_collection()
        ids = [f"{regulation_id}_chunk_{i}" for i in range(len(chunks))]

        metadatas = [
            {
                # ── Identity ──────────────────────────────────
                "regulationId":    str(regulation_id),
                "regulationCode":  str(regulation.get("regulationCode", "")),
                "title":           str(regulation.get("title", "")),
                "shortTitle":      str(regulation.get("shortTitle", "") or ""),
                # ── Classification ────────────────────────────
                "jurisdiction":    str(regulation.get("jurisdiction", "")),
                "regulationType":  str(regulation.get("regulationType", "")),
                "regulatoryStatus": str(regulation.get("regulatoryStatus", "")),
                "affectedAreas":   affected_areas_str,
                "industries":      industries_str,
                "tags":            tags_str,
                # ── Source ────────────────────────────────────
                "sourceName":      source_name,
                "sourceUrl":       source_url,
                # ── Lifecycle ─────────────────────────────────
                "effectiveDate":   eff_date_str,
                "version":         version_val,
                # ── Chunk info ────────────────────────────────
                "chunkIndex":      i,
                "chunkTotal":      len(chunks),
                # ── Document type (for AI attribution) ────────
                "documentType":    "regulation",
                "source":          "regulation_center",
            }
            for i in range(len(chunks))
        ]

        collection.add(
            ids=ids,
            embeddings=embeddings,
            documents=chunks,
            metadatas=metadatas
        )

        # 6. Update ragStatus -> INDEXED in MongoDB
        self._update_rag_status(regulation_id, "INDEXED")

        return {
            "success": True,
            "message": f"Successfully indexed regulation {regulation_id}.",
            "data": {
                "regulationId":   str(regulation_id),
                "regulationCode": str(regulation.get("regulationCode", "")),
                "chunksCount":    len(chunks),
                "version":        version_val,
            }
        }

    def reindex_regulation(self, regulation_id: str) -> dict:
        """
        Re-index an updated regulation.
        Deletes old chunks then regenerates from current MongoDB state.
        """
        return self.index_regulation(regulation_id)

    def delete_regulation_index(self, regulation_id: str) -> dict:
        """
        Delete all ChromaDB vectors for this regulation.
        Called when a regulation is archived or deleted.
        """
        try:
            collection = get_regulations_collection()
            collection.delete(where={"regulationId": str(regulation_id)})
            return {
                "success": True,
                "message": f"Successfully removed index for regulation {regulation_id}."
            }
        except Exception as e:
            return {
                "success": True,
                "message": f"Index deletion for regulation {regulation_id} completed ({e})."
            }
