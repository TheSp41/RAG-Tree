# 🌳 RAG-Tree — Vectorless Document Q&A & Quiz Engine

A stateless, token-efficient document Q&A and active-recall quiz system built without vector databases, embeddings, or cosine similarity searches. The system leverages **PageIndex** to parse PDFs into hierarchical JSON document trees and **Groq** (via LangChain & Pydantic) to perform reasoning-based node retrieval, page-cited answer generation, and automated flashcard creation.

## 🌟 Key Features

- **Vectorless Tree Retrieval:** Replaces Pinecone, FAISS, and Chroma with structural JSON document trees (`node_id`, section titles, page indices, and summaries) for deterministic section lookup.
- **Token-Efficient Stateless Architecture:** Eliminates chat-history re-transmission and compresses document trees (`compress_tree`) prior to LLM inference, cutting token consumption and latency.
- **Structured Output Node Selection:** Enforces strict JSON schemas (`TreeSearchResponse` & `LLMQuizOutput`) via Pydantic (`with_structured_output`) so the LLM outputs step-by-step selection reasoning alongside exact target `node_ids` and quiz payloads.
- **Grounded Page-Cited Answers:** Synthesizes answers strictly from extracted node text with inline section titles and page numbers (`Section Title | Page X`).
- **Active-Recall Quiz Mode:** Samples substantive text nodes from the document tree (`get_all_text_nodes`) to generate comprehension questions, answers, explanations, and exact section/page citations.
- **Next.js API Proxy Layer:** Server-side Route Handlers hide backend service URLs, eliminate browser CORS issues, and standardize `{ success: true | false }` payloads.
- **Automated Cloud Cleanup:** Provides a `DELETE /delete/{doc_id}` endpoint to purge cached document trees from PageIndex storage at the end of a session.

## 🔍 3-Step Vectorless RAG Pipeline

The system replaces traditional embedding search with a structured 3-step reasoning workflow:

1. **Step 1: Tree Compression & Reasoning Search**
   - Fetches the cached hierarchical JSON tree from PageIndex via `doc_id` and strips full body text down to `node_id`, `title`, `page_index`, and an 80-character summary (`compress_tree`).
   - Passes the compressed tree to Groq (`llama-3.1-8b-instant`) with a Pydantic schema to identify the exact `node_ids` most likely to contain the answer.
2. **Step 2: O(1) Node Traversal & Context Extraction**
   - Traverses the full document tree (`find_nodes_by_ids`) using a set lookup to retrieve the complete, untruncated text for the selected `node_ids`.
   - Raises a structured `404 NO_RELEVANT_SECTIONS` exception if no matching nodes exist.
3. **Step 3: Grounded Synthesis & Citation**
   - Formats retrieved sections with explicit section titles and page headers (`[Section: '...' | Page X]`).
   - Generates a grounded answer constrained strictly to the retrieved context with parenthetical section and page citations.

## 🏗️ Architecture & Tech Stack

```text
 ┌────────────────────────────────┐         ┌────────────────────────────────┐
 │        Next.js Frontend        │         │        FastAPI Backend         │
 │   (App Router, React, TS/JS)   │ ──────> │  (Python, Pydantic, Uvicorn)   │
 └───────────────┬────────────────┘         └───────────────┬────────────────┘
                 │                                          │
                 ▼                                          ▼
 ┌────────────────────────────────┐         ┌────────────────────────────────┐
 │       Next.js API Proxy        │         │        PageIndex Cloud         │
 │  (App Router Route Handlers)   │         │ (PDF-to-Tree Index & Caching)  │
 └───────────────┬────────────────┘         └───────────────┬────────────────┘
                 │                                          │
                 ▼                                          ▼
 ┌────────────────────────────────┐         ┌────────────────────────────────┐
 │   3-Step Vectorless Pipeline   │         │       Groq + LangChain         │
 │ (Compress -> Traverse -> Cite) │ ──────> │  (Q&A & Active-Recall Quiz)    │
 └────────────────────────────────┘         └────────────────────────────────┘
```

### Frontend
- **Framework:** Next.js (App Router, Client Components & Server Route Handlers)
- **Language:** TypeScript / JavaScript
- **Styling:** Tailwind CSS
- **Authentication:** Clerk

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **LLM & Orchestration:** Groq API (`llama-3.1-8b-instant`) via LangChain (`langchain-groq`)
- **Validation & Schemas:** Pydantic (`BaseModel`, `with_structured_output`)
- **Tree Indexing:** PageIndex API
- **Server:** Uvicorn

## 📁 Repository Structure

```text
.
├── backend/                        # FastAPI Backend Application
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat.py             # /chat and /quiz endpoints
│   │   │   └── document.py         # /upload and /delete/{doc_id} endpoints
│   │   ├── core/
│   │   │   └── config.py           # Environment variables & CORS settings
│   │   ├── models/
│   │   │   └── schemas.py          # Pydantic request/response schemas
│   │   ├── services/
│   │   │   ├── ai_service.py       # Groq RAG pipeline & quiz generation logic
│   │   │   ├── pageindex_service.py# PageIndex upload, tree fetch, and delete
│   │   │   └── retriever.py        # Tree compression & node traversal utilities
│   │   └── main.py                 # Backend entry point & middleware
│   └── .env                        # Backend environment variables
├── frontend/                       # Next.js Frontend Application
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts       # Proxy API route handler to FastAPI /chat
│   │   │   ├── quiz/route.ts       # Proxy API route handler to FastAPI /quiz
│   │   │   └── upload/route.ts     # Multipart PDF proxy route to FastAPI /upload
│   │   └── page.jsx                # Main UI (Upload, Stateless Chat & Flashcard Quiz)
│   └── .env.local                  # Frontend environment variables
└── README.md
```

## ⚙️ Environment Configuration

Create a `.env` file in `backend/` and a `.env.local` file in `frontend/`:

### Backend (`backend/.env`)
```env
# LLM & Indexing Configuration
GROQ_API_KEY=your_groq_api_key_here
PAGEINDEX_API_KEY=your_pageindex_api_key_here

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)
```env
# Backend Proxy Target
PYTHON_BACKEND_URL=http://localhost:8000

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
```

## 🚀 Getting Started

### 1. Backend Setup (FastAPI)

1. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
2. Install backend dependencies:
   ```bash
   pip install fastapi uvicorn pydantic langchain-groq python-multipart requests python-dotenv
   ```
3. Start the FastAPI server:
   ```bash
   python -m uvicorn app.main:app --reload --port 8000
   ```

### 2. Frontend Setup (Next.js)

1. Install Node.js dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.

## 📡 API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/upload` | Uploads a PDF (`multipart/form-data`), builds a PageIndex tree, and returns a `doc_id`. |
| `POST` | `/chat` | Runs the 3-step vectorless RAG pipeline against `doc_id` and returns a cited answer. |
| `POST` | `/quiz` | Samples a substantive tree node and generates a comprehension question, answer, and explanation. |
| `DELETE` | `/delete/{doc_id}` | Permanently deletes a cached document tree from PageIndex cloud storage. |

## 🛡️ Error Handling & Reliability

- **RESTful HTTP Exceptions:** Uses native FastAPI `HTTPException` responses (`400`, `404`, `500`) with machine-readable error codes (`EMPTY_QUERY`, `INVALID_TREE`, `NO_TEXT`, `DOCUMENT_NOT_FOUND`, `NO_RELEVANT_SECTIONS`, `TREE_SEARCH_FAILED`, `GENERATION_FAILED`, `QUIZ_GENERATION_FAILED`).
- **Normalized Proxy Responses:** Next.js Route Handlers catch upstream or network failures and inject `"success": false` alongside error details so client state handling remains predictable.
- **Automatic LLM Retries:** Configured with `max_retries=3` on `ChatGroq` to recover gracefully from transient free-tier rate limits.

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request for any bug fixes, improvements, or additional document parsing modules.

## 📄 License

This project is licensed under the MIT License.
