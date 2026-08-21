from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class IndexResponse(BaseModel):
    success: bool
    message: str
    chunks_indexed: Optional[int] = 0

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, description="User question or prompt")
    conversationId: Optional[str] = Field(None, description="Optional conversation session ID")
    inputType: Optional[str] = Field("text", description="Input format: text or voice")
    voiceResponse: Optional[bool] = Field(False, description="Whether to request TTS audio synthesis")

class SourceItem(BaseModel):
    title: str
    collection: str
    sourceType: Optional[str] = None
    url: Optional[str] = None

class ChatResponseData(BaseModel):
    answer: str
    sources: List[SourceItem]
    agent: str
    intent: str = "KnowledgeAgent"  # Routed agent name (intent classification result)
    conversationId: str
    transcript: Optional[str] = None
    audioUrl: Optional[str] = None
    voiceAvailable: bool = True

class ChatResponse(BaseModel):
    success: bool = True
    data: ChatResponseData


class ConversationSummary(BaseModel):
    conversationId: str
    messageCount: int
    lastMessage: Optional[str] = None
    lastTimestamp: Optional[str] = None

class ConversationListResponse(BaseModel):
    success: bool = True
    data: List[ConversationSummary]
