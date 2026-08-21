import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.knowledge import router as knowledge_router
from api.chat import router as chat_router
from api.regulations import router as regulations_router
from api.voice import router as voice_router
from api.whatsapp import router as whatsapp_router
from utils.config import settings

app = FastAPI(
    title="EasiTex AI Service",
    description="Vector Indexing & RAG microservice for EasiTex platform",
    version="2.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(knowledge_router)
app.include_router(chat_router)
app.include_router(regulations_router)
app.include_router(voice_router)
app.include_router(whatsapp_router)

@app.get("/", tags=["Health"])
async def root():
    return {
        "success": True,
        "service": "EasiTex AI Service",
        "status": "online",
        "version": "2.0.0",
        "endpoints": {
            "chat": "/chat | /chat/stream | /chat/history | /chat/conversations | /chat/suggestions",
            "voice": "/voice/transcribe | /voice/synthesize",
            "whatsapp": "/whatsapp/webhook | /whatsapp/status",
            "knowledge": "/knowledge/index | /knowledge/query",
            "regulations": "/regulations/index | /regulations/query",
        }
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=True
    )
