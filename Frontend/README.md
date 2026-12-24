# Enterprise-IT-Support-RAG-AI-Agent (Simple Modular React + Normal CSS)

A clean, lightweight React frontend using **plain CSS** (no Tailwind required) and a simple modular folder layout.

## Quick Start

```bash
npm install
npm run dev
```

## Folder Structure

```text
src/
├── main.jsx                    # App entry point
├── styles.css                  # Plain normal CSS (easy to customize)
├── config.js                   # Backend URLs & index/model settings
├── data.js                     # Static sample files, workflow & Demo response
├── api.js                      # Simple fetch calls (/api/chat, /api/upload)
├── App.jsx                     # Connects state, handlers & components
└── components/
    ├── Header.jsx              # Title, Demo/Live toggle, thread_id, New Chat
    ├── Sidebar.jsx             # File upload, Pinecone Top-K, Tavily controls
    ├── ChatArea.jsx            # Messages, [KB-%]/[WB-%] pills & composer
    ├── RightPanel.jsx          # Workflow Track & filterable Citations
    └── PayloadModal.jsx        # /api/chat JSON request preview modal
```

## Connecting Your FastAPI Backend

1. Open `src/config.js` and update `API_BASE_URL`, `CHAT_ENDPOINT`, and `UPLOAD_ENDPOINT`.
2. In `src/App.jsx`, change `useState(true)` to `useState(false)` (or click the **Demo Mode** badge in the top bar).
3. Ensure CORS is enabled on your FastAPI server for `http://localhost:5173`.
