from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import document, chat
from dotenv import load_dotenv
import os
app = FastAPI(title="PageIndex Vectorless RAG")
load_dotenv()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(document.router, prefix="/api", tags=["Documents"])
app.include_router(chat.router, prefix="/api", tags=["Chat"])

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Vectorless RAG Backend is running!"}