from pathlib import Path
import gc
import shutil
from contextlib import suppress
from typing import List, Dict, Any

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from graph import rag_graph
from ingest import ingest_documents, LOADERS

app = FastAPI(title="RAG Backend API")

# Folder where uploaded files are saved before ingestion
UPLOAD_DIR = Path(__file__).parent / "data"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","http://127.0.0.1:5173",],  # Tighten to your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    query: str
    thread_id: str = "session-1"
    use_web_search: bool = True
    tavily_max_results: int = Field(default=3, ge=1, le=10)
    pinecone_top_k: int = Field(default=3, ge=1, le=10)


class ChatResponse(BaseModel):
    answer: str
    citations: List[Dict[str, Any]]
    workflow_trace: List[Dict[str, str]]  # <-- Updated to match {"heading", "text"} cards
    thread_id: str


@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/v1/models")
def list_models():
    return {"status": "ok"}

@app.post("/api/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    try:
        config = {"configurable": {"thread_id": req.thread_id}}
        initial_state = {
            "query": req.query,
            "use_web_search": req.use_web_search,
            "tavily_max_results": req.tavily_max_results,
            "pinecone_top_k": req.pinecone_top_k,
            "pinecone_docs": [],
            "tavily_docs": [],
            "answer": "",
            "citations": [],
            "workflow_trace": [],
        }
        result = rag_graph.invoke(initial_state, config=config)

        return ChatResponse(
            answer=result.get("answer", ""),
            citations=result.get("citations", []),
            workflow_trace=result.get("workflow_trace", []),
            thread_id=req.thread_id,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    ext = Path(file.filename).suffix.lower()
    if ext not in LOADERS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {ext}. Allowed: {', '.join(LOADERS.keys())}",
        )

    save_path = UPLOAD_DIR / file.filename
    try:
        with save_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        summary = ingest_documents(str(save_path))
        chunks = summary["chunks_ingested"] if isinstance(summary, dict) else 0

        return {
            "status": "success",
            "filename": file.filename,
            "chunks_ingested": chunks,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        file.file.close()
        # PDF/DOCX loaders may still hold the file handle open until garbage
        # collection; collect first, and never fail the request if cleanup fails.
        gc.collect()
        with suppress(OSError):
            save_path.unlink(missing_ok=True)