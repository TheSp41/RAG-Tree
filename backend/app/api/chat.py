import asyncio
from typing import List # <-- Added this import
from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse
from app.models.schemas import ChatRequest, ChatResponse, QuizRequest, QuizResponse
from app.services.pdf_parser import get_document_tree
from app.services.llm_service import custom_vectorless_rag
from app.services.quiz_response import generate_question_from_doc

router = APIRouter()

async def stream_chat_response(message: str, doc_id: str):
    """A generator function that yields response chunks."""
    tree = get_document_tree(doc_id)
    if not tree:
        yield "Error: Document tree not found or index expired."
        return

    # Assuming custom_vectorless_rag can be made to yield chunks or we simulate it here.
    full_response = custom_vectorless_rag(message, tree).get("answer", "Sorry, I couldn't generate a response.")
    
    for char in full_response:
        yield char
        await asyncio.sleep(0.02) # Simulate processing time for each chunk

@router.post("/message")
async def message_endpoint(request: ChatRequest):
    return StreamingResponse(stream_chat_response(request.text, request.documentId), media_type="text/plain")

# 1. Changed response_model to List[QuizResponse]
@router.post("/quiz", response_model=List[QuizResponse]) 
async def quiz_endpoint(request: QuizRequest):
    tree = get_document_tree(request.documentId)
    if not tree:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "DOCUMENT_NOT_FOUND", "message": "Document tree not found."}
        )
    
    quiz_data = generate_question_from_doc(tree)
    
    # 2. Changed this line to return the list directly!
    return quiz_data