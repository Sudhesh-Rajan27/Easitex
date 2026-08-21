import os
from dotenv import load_dotenv

# Load .env
load_dotenv()

class Settings:
    PORT: int = int(os.getenv("PORT", "8000"))
    HOST: str = os.getenv("HOST", "0.0.0.0")
    
    JWT_SECRET: str = os.getenv("JWT_SECRET", "your_super_secret_jwt_key_change_in_production")
    EXPRESS_API_BASE: str = os.getenv("EXPRESS_API_BASE", "http://127.0.0.1:5000/api")

    MONGO_URI: str = os.getenv(
        "MONGO_URI", 
        "mongodb+srv://sudheshrajanmn:Su%40270404@rajan-cluster.gdaj1.mongodb.net/?appName=Rajan-cluster"
    )
    
    CHROMA_HOST: str = os.getenv("CHROMA_HOST", "api.trychroma.com")
    CHROMA_API_KEY: str = os.getenv("CHROMA_API_KEY", "ck-XbesbWS8GrhuGrcGJkqNtcgCnDHa8pcMzzaA6T51jVg")
    CHROMA_TENANT: str = os.getenv("CHROMA_TENANT", "907465f5-1262-41fb-89a4-ff99260fdd0a")
    CHROMA_DATABASE: str = os.getenv("CHROMA_DATABASE", "EasiTex-AI")
    
    EMBEDDING_MODEL_NAME: str = os.getenv("EMBEDDING_MODEL_NAME", "BAAI/bge-small-en-v1.5")
    
    # LLM Settings
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "gemini")  # "openai", "gemini", or "mock"
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL_NAME: str = os.getenv("OPENAI_MODEL_NAME", "gpt-3.5-turbo")
    
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", os.getenv("GOOGLE_API_KEY", ""))
    GEMINI_MODEL_NAME: str = os.getenv("GEMINI_MODEL_NAME", "gemini-1.5-flash")

settings = Settings()
