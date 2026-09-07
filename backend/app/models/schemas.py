from pydantic import BaseModel
from typing import List, Dict, Optional

class ChatRequest(BaseModel):
    text: str
    documentId: str

class ChatResponse(BaseModel):
    response: str
class QuizRequest(BaseModel):
    documentId: str

class QuizResponse(BaseModel):
    question: str
    correct_answer: str
    explanation: str
    section_title: str
    page: str