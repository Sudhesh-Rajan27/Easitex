"""
api/regulations.py
FastAPI router for Regulation Center RAG indexing (Phase 10)
─────────────────────────────────────────────────────────────────────────────
Routes:
  POST   /regulations/index/{regulation_id}   — index a published regulation
  POST   /regulations/reindex/{regulation_id} — reindex (after update)
  DELETE /regulations/index/{regulation_id}   — remove from ChromaDB

These endpoints are called by the Express server via fire-and-forget fetch().
They are NOT called directly by the React frontend.

Architecture:
  Express (Node.js)       FastAPI (Python)
  ─────────────────       ────────────────
  publishRegulation()  →  POST /regulations/index/:id
  updateRegulation()   →  POST /regulations/reindex/:id
  archiveRegulation()  →  DELETE /regulations/index/:id
  deleteRegulation()   →  DELETE /regulations/index/:id
─────────────────────────────────────────────────────────────────────────────
"""

from fastapi import APIRouter, HTTPException, status
from models.schemas import IndexResponse
from rag.regulation_indexer import RegulationIndexerService

router = APIRouter(prefix="/regulations", tags=["Regulation Indexing"])
indexer = RegulationIndexerService()


@router.post("/index/{regulation_id}", response_model=IndexResponse)
async def index_regulation(regulation_id: str):
    """
    Index a published Regulation Center record into ChromaDB.
    Only regulations with publicationStatus == PUBLISHED are indexed.
    """
    result = indexer.index_regulation(regulation_id)
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("message")
        )
    return result


@router.post("/reindex/{regulation_id}", response_model=IndexResponse)
async def reindex_regulation(regulation_id: str):
    """
    Re-index an updated regulation.
    Removes old ChromaDB vectors and regenerates from current MongoDB content.
    Called automatically by Express when a published regulation is updated.
    """
    result = indexer.reindex_regulation(regulation_id)
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("message")
        )
    return result


@router.delete("/index/{regulation_id}", response_model=IndexResponse)
async def delete_regulation_index(regulation_id: str):
    """
    Delete all ChromaDB vectors for a regulation.
    Called when a regulation is archived or hard-deleted.
    """
    result = indexer.delete_regulation_index(regulation_id)
    return result
