from fastapi import APIRouter, HTTPException, status
from models.schemas import IndexResponse
from rag.indexer import IndexerService

router = APIRouter(prefix="/knowledge", tags=["Knowledge Indexing"])
indexer = IndexerService()

@router.post("/index/{article_id}", response_model=IndexResponse)
async def index_article(article_id: str):
    """
    Index a published Knowledge Hub article into ChromaDB.
    """
    result = indexer.index_article(article_id)
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("message")
        )
    return result

@router.post("/reindex/{article_id}", response_model=IndexResponse)
async def reindex_article(article_id: str):
    """
    Re-index an updated Knowledge Hub article (replaces old vectors).
    """
    result = indexer.reindex_article(article_id)
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("message")
        )
    return result

@router.delete("/index/{article_id}", response_model=IndexResponse)
async def delete_article_index(article_id: str):
    """
    Delete all vector embeddings for an article from ChromaDB.
    """
    result = indexer.delete_article_index(article_id)
    return result
