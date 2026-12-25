import os
from pathlib import Path
from dotenv import load_dotenv

# Load backend/.env relative to this file so it works from any working directory
load_dotenv(Path(__file__).resolve().parent / ".env")

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "rag-index")

TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

EMBED_MODEL = "sentence-transformers/all-MiniLM-L6-v2"  # 384-dim vectors
RAG_TOP_K = 4

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

# Primary model first, followed by fallbacks in order
LLM_MODELS = [
    "gemini/gemini-3.5-flash-lite",
    "groq/openai/gpt-oss-120b",
    "openrouter/nvidia/nemotron-3.5-super-vl",
]

# Disable LiteLLM's remote cost-map fetch
os.environ["LITELLM_LOCAL_MODEL_COST_MAP"] = "True"


