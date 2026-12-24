# Enterprise IT Support Agentic RAG Chatbot

An agentic **Retrieval-Augmented Generation (RAG)** assistant for internal IT support. It combines an internal knowledge base (**Pinecone** + HuggingFace embeddings) with live web results (**Tavily**) through a **LangGraph** workflow, produces grounded answers with inline citations, and exposes a full execution trace inside a modern **React** chat UI.

![Python](https://img.shields.io/badge/Python-3.14+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-Agentic%20Workflow-1C3C3C)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Pinecone](https://img.shields.io/badge/Pinecone-Vector%20DB-000000?logo=pinecone&logoColor=white)

---

## 📸 Screenshots

### Landing / Empty State
![Landing state](Public/Screenshot%202026-12-24%20093101.png)

### Grounded Answer with Inline Citations & Workflow Trace
![Chat response with citations](Public/Screenshot%202026-12-24%20091552.png)

### Workflow Track (Agent Execution Trace)
![Workflow track](Public/Screenshot%202026-12-24%20093004.png)

### Citations Panel (Knowledge Base vs. Web Sources)
![Citations panel](Public/Screenshot%202026-12-24%20093031.png)

> All screenshots are stored in the [`Public/`](Public) folder.

---

## ✨ Features

- **Agentic LangGraph pipeline** — deterministic multi-node workflow with conditional routing, compiled with an in-memory `MemorySaver` checkpointer for per-session (`thread_id`) conversation state.
- **Two-stage retrieval**
  - **Internal KB** — PDF / DOCX / TXT documents chunked and embedded into **Pinecone** serverless (`all-MiniLM-L6-v2`, 384-dim, cosine).
  - **Live Web** — **Tavily** search, toggled per query, with configurable max results.
- **PII Guardrail** — regex-based redaction of emails, phone numbers, SSNs, credit cards, Aadhaar, and PAN before retrieval. The UI surfaces `pii_detected: true/false`.
- **Grounded synthesis with LLM fallback chain** — LiteLLM tries the primary model (Gemini) and automatically falls back to Groq and OpenRouter on failure.
- **Inline citations** — sources are numbered `[1]`, `[2]`, … in the prompt and rendered in the UI as `[KB-xx.x%]` / `[WB-xx.x%]` pills with match scores.
- **Full observability** — every node appends a trace card (`heading` + `text`) showing retrieved chunk counts, average similarity, model used, and citation mapping.
- **Document upload & ingestion** — drag-and-drop upload from the UI (`POST /api/upload`) or batch ingestion from the CLI.
- **Polished React UI** — Demo mode (no backend needed) vs. Live API toggle, collapsible sidebars, citation filters, payload preview modal, session management (`thread_id`), and copy-to-clipboard.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    START([START]) --> PII[pii_guardrail<br/>Mask PII in query]
    PII --> PC[pinecone<br/>Vector retrieval from Pinecone]
    PC -->|use_web_search = true| WS[web_search<br/>Tavily live search]
    PC -->|use_web_search = false| GEN[generate<br/>Grounded answer + citations]
    WS --> GEN
    GEN --> END([END])
```

The compiled LangGraph diagram is also available at [`graph.png`](graph.png) (auto-generated on import of `backend/graph.py`).

### Workflow Nodes

| Node | Responsibility |
|---|---|
| `pii_guardrail` | Detects and masks PII in the incoming query; records `pii_detected` in the trace. |
| `pinecone` | Embeds the sanitized query and retrieves the top-K matching chunks from Pinecone with % scores. |
| `web_search` | Conditionally (when `use_web_search=True`) fetches live Tavily results with % scores. |
| `generate` | Combines Pinecone + Tavily context into a numbered prompt, calls LiteLLM with fallbacks, and returns a grounded answer, citations, and trace. |

### Data Flow

```text
Upload / CLI ingest                         Chat request
        │                                       │
        ▼                                       ▼
 load (.pdf/.txt/.docx)                 POST /api/chat
        │                                       │
 chunk (800 / overlap 150)             pii_guardrail (mask PII)
        │                                       │
 embed (all-MiniLM-L6-v2, 384d)        pinecone retrieval (top_k)
        │                                       │
   Pinecone index  ◄───────────────────  web_search (Tavily, optional)
  (`rag-index`)                                 │
                                          generate (LiteLLM fallbacks)
                                                │
                                    answer + citations + workflow_trace
```

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Orchestration | LangGraph, LangChain |
| LLM Gateway | LiteLLM (Gemini → Groq → OpenRouter fallback) |
| Embeddings | `sentence-transformers/all-MiniLM-L6-v2` via `langchain-huggingface` |
| Vector DB | Pinecone (serverless, 384-dim, cosine) |
| Web Search | Tavily |
| Backend | FastAPI, Uvicorn, Pydantic |
| Document Loaders | pypdf, docx2txt, LangChain text splitters |
| Frontend | React 18, Vite 6, lucide-react, plain CSS |
| Package Manager | `uv` (Python), `npm` (Frontend) |

---

## 📁 Project Structure

```text
IT-Support-Agentic-RAG-ChatBot/
├── backend/
│   ├── api.py            # FastAPI app: /api/chat, /api/upload, CORS
│   ├── config.py         # Env vars, model fallback list, embedding model settings
│   ├── graph.py          # LangGraph state, nodes, routing, compiled graph
│   ├── guardrails.py     # PII detection & masking regexes
│   ├── ingest.py         # Load → chunk → embed → upsert into Pinecone
│   ├── vector_db.py      # Pinecone index creation & similarity search
│   ├── web_search.py     # Tavily search wrapper
│   ├── main.py           # CLI runner (`ask_rag`) for quick testing
│   ├── graph.png         # Compiled workflow diagram
│   └── data/             # Sample source documents (HR, remote work, security policies)
├── Frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx       # Top-level state, handlers, layout
│       ├── api.js        # fetch helpers (/api/chat, /api/upload)
│       ├── config.js     # API base URL, endpoints, model/index names
│       ├── data.js       # Demo-mode sample response, files, workflow
│       ├── styles.css    # Plain CSS styling
│       └── components/
│           ├── Header.jsx       # Branding, Demo/Live toggle, thread_id, New Chat
│           ├── Sidebar.jsx      # KB upload, Pinecone Top-K, Tavily toggle
│           ├── ChatArea.jsx     # Messages, inline citation pills, composer
│           ├── RightPanel.jsx   # Workflow Track & filterable Citations
│           └── PayloadModal.jsx # /api/chat request preview modal
├── Public/               # Frontend screenshots used in this README
├── main.py               # Placeholder FastAPI app (not used by the UI)
├── pyproject.toml        # Python project metadata & dependencies (uv)
├── requirements.txt      # pip-compatible dependency list
├── uv.lock               # Locked Python dependency versions
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python **3.14+** and [`uv`](https://docs.astral.sh/uv/)
- Node.js **18+** and `npm`
- API keys for: **Pinecone**, **Tavily**, and at least one LLM provider (**Google Gemini**, **Groq**, or **OpenRouter**)

### 1. Configure the Backend Environment

Create `backend/.env` with the following variables:

```env
# Vector DB
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX_NAME=rag-index

# Web Search
TAVILY_API_KEY=your_tavily_api_key

# LLM providers (LiteLLM fallback chain: Gemini → Groq → OpenRouter)
GOOGLE_API_KEY=your_google_api_key
GROQ_API_KEY=your_groq_api_key
OPENROUTER_API_KEY=your_openrouter_api_key
```

> `PINECONE_INDEX_NAME` defaults to `rag-index`. The index is created automatically (AWS `us-east-1`, cosine, 384 dims) on first use if it does not exist.

### 2. Install Python Dependencies

From the project root:

```bash
uv sync
```

### 3. Ingest Documents

Sample policies are already in `backend/data/` (`HR-Policy.pdf`, `Remote_Working_Policy.pdf`, `IT-Security-Policy-2026.pdf`). To ingest them into Pinecone:

```bash
cd backend
uv run python ingest.py
```

`ingest.py` accepts either a single file or a folder path via `ingest_documents(path)`. You can also upload documents directly from the UI.

### 4. Run the Backend (FastAPI)

From the project root:

```bash
uv run uvicorn api:app --reload --app-dir backend
```

- **API:** http://127.0.0.1:8000/
- **Swagger UI:** http://127.0.0.1:8000/docs
- **ReDoc:** http://127.0.0.1:8000/redoc

### 5. Run the Frontend

```bash
cd Frontend
npm install
npm run dev
```

Open the Vite dev URL (default http://localhost:5173).

By default the UI starts in **Demo Mode** (uses static sample data, no backend required). Click the **Demo Mode** badge in the header to switch to **Live API**, or set `useState(false)` for `demoMode` in `Frontend/src/App.jsx`.

To point the frontend at a different backend, edit `Frontend/src/config.js`:

```js
export const API_BASE_URL = 'http://localhost:8000';
export const CHAT_ENDPOINT = '/api/chat';
export const UPLOAD_ENDPOINT = '/api/upload';
```

---

## 🔌 API Reference

### `GET /`

Health check.

```json
{ "status": "ok" }
```

### `POST /api/chat`

Run the LangGraph workflow for a query.

**Request body**

| Field | Type | Default | Description |
|---|---|---|---|
| `query` | string | — | User question (PII is masked before retrieval). |
| `thread_id` | string | `"session-1"` | Conversation/session identifier used by the checkpointer. |
| `use_web_search` | boolean | `true` | Enable Tavily web search. |
| `tavily_max_results` | integer (1–10) | `3` | Number of web results to fetch. |
| `pinecone_top_k` | integer (1–10) | `4` | Accepted in the request schema; retrieval currently uses `RAG_TOP_K` from `backend/config.py`. |

Example:

```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is the remote working policy?",
    "thread_id": "session-1",
    "use_web_search": true,
    "tavily_max_results": 3,
    "pinecone_top_k": 4
  }'
```

**Response body**

```json
{
  "answer": "Based on the provided context: ... [1] ... [2]",
  "citations": [
    {
      "id": 1,
      "type": "pinecone",
      "title": "Remote_Working_Policy.pdf",
      "score_pct": 53.7,
      "ref": "page 4"
    },
    {
      "id": 5,
      "type": "tavily",
      "title": "Example web result",
      "score_pct": 57.6,
      "ref": "https://example.com/article"
    }
  ],
  "workflow_trace": [
    { "heading": "Intent & Query Guardrail", "text": "pii_detected: false" },
    { "heading": "Pinecone Vector Retrieval", "text": "Found 4 chunks from index 'rag-index' (top_k=4, avg match: 46.5%)" },
    { "heading": "Tavily Web Search", "text": "Found 3 live results (max_results=3, avg match: 54.5%)" },
    { "heading": "LLM Synthesis", "text": "gemini-3.5-flash-lite grounded response using 7 sources" },
    { "heading": "Citation Verification", "text": "Mapped 4-[KB] and 3-[WEB] scores" }
  ],
  "thread_id": "session-1"
}
```

### `POST /api/upload`

Upload and ingest a document into Pinecone. The file is saved temporarily, processed, and deleted after ingestion.

**Request:** `multipart/form-data` with field `file` (`.pdf`, `.txt`, or `.docx`).

```bash
curl -X POST http://localhost:8000/api/upload \
  -F "file=@backend/data/HR-Policy.pdf"
```

**Response**

```json
{
  "status": "success",
  "filename": "HR-Policy.pdf",
  "chunks_ingested": 24
}
```

---

## 🛡️ Guardrails

`backend/guardrails.py` scans every query before retrieval and replaces sensitive values with `[REDACTED_<TYPE>]`:

| PII Type | Example Pattern |
|---|---|
| `EMAIL` | `user@example.com` |
| `PHONE` | `555-123-4567` |
| `SSN` | `123-45-6789` |
| `CREDIT_CARD` | `1234 5678 9012 3456` |
| `AADHAAR` | `1234 5678 9012` |
| `PAN` | `ABCDE1234F` |

Detected types are reported in the workflow trace and surfaced as a `pii_detected: true/false` badge in the chat UI.

---

## 🧪 Useful Commands

### Python (`uv`)

| Command | Description |
|---|---|
| `uv sync` | Install/sync project dependencies from `uv.lock` |
| `uv add <package>` | Add a dependency |
| `uv remove <package>` | Remove a dependency |
| `uv lock` | Update the lockfile |
| `uv tree` | View installed dependency tree |
| `uv pip list` | List installed packages |
| `uv run uvicorn api:app --reload --app-dir backend` | Start the FastAPI dev server |
| `cd backend; uv run python ingest.py` | Ingest documents from `backend/data/` |
| `cd backend; uv run python main.py` | Run a sample query from the CLI |
| `cd backend; uv run python graph.py` | Run built-in workflow tests (web search ON/OFF) |
| `cd backend; uv run python vector_db.py` | Test Pinecone retrieval |
| `cd backend; uv run python web_search.py` | Test Tavily search |

### Frontend (`npm`)

| Command | Description |
|---|---|
| `npm install` | Install frontend dependencies |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build production bundle |
| `npm run preview` | Preview the production build |

---

## 🔍 Troubleshooting

| Issue | Fix |
|---|---|
| `ModuleNotFoundError: guardrails` / `config` | Run the backend with `--app-dir backend` from the root, or from inside `backend/`. |
| Frontend shows "Request failed" | Ensure FastAPI is running at `http://localhost:8000` and the header badge is set to **Live API** (not Demo Mode). |
| LLM errors on a provider | LiteLLM automatically falls back across `LLM_MODELS` in `backend/config.py` (Gemini → Groq → OpenRouter); make sure the corresponding API keys are set. |
| Pinecone index missing | It is created automatically on first use; verify `PINECONE_API_KEY` is valid. |
| Upload rejected | Only `.pdf`, `.txt`, and `.docx` are supported. |
| CORS errors | `backend/api.py` currently allows all origins for development; tighten `allow_origins` for production. |

---

## 📝 Notes

- `backend/graph.py` writes `graph.png` to the current working directory whenever it is imported.
- The root `main.py` is a placeholder FastAPI app and is not used by the frontend — run `backend/api.py` instead.
- `uv.lock` pins exact Python dependency versions for reproducible installs; commit it to Git.
- Remember to keep `backend/.env` out of version control and rotate API keys if they are ever shared.
