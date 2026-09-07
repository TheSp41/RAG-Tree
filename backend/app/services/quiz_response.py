import random
import json
from app.services.retriever import get_all_text_nodes
from pydantic import BaseModel, Field
from langchain_groq import ChatGroq
from fastapi import HTTPException, status
from app.core.config import settings
class LLMQuizOutput(BaseModel):
    question: str = Field(description="A challenging educational question testing the user's knowledge of the text.")
    correct_answer: str = Field(description="The exact correct answer.")
    explanation: str = Field(description="A brief explanation of why the answer is correct based on the text.")

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0.1,  
    api_key=settings.GROQ_API_KEY
)
quiz_llm = llm.with_structured_output(LLMQuizOutput)

def generate_question_from_doc(tree: list, num_questions: int = 5) -> list[dict]:
    available_nodes = get_all_text_nodes(tree)
    if not available_nodes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "NO_TEXT", "message": "Document does not contain enough text to generate questions."}
        )

    num_to_generate = min(num_questions, len(available_nodes))
    target_nodes = random.sample(available_nodes, num_to_generate)
    
    questions = []

    for target_node in target_nodes:
        context = f"[Section: {target_node.get('title', 'Unknown')} | Page {target_node.get('page_index', '?')}]\n{target_node.get('text', '')}"
        prompt = f"""You are an expert tutor. Based ONLY on the following text section, generate an educational test question. 
It should test comprehension, not just rote memorization. 

Source Text:
{context}"""
        try:
            result: LLMQuizOutput = quiz_llm.invoke([("human", prompt)])
            questions.append({
                "question": result.question,
                "correct_answer": result.correct_answer,
                "explanation": result.explanation,
                "section_title": target_node.get("title", "Unknown"),
                "page": str(target_node.get("page_index", "?"))
            })
            
        except Exception as e:
            # In a multi-question setup, we might want to log the error and continue
            print(f"Could not generate a question for a node. Error: {e}")

    if not questions:
         raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"code": "QUIZ_GENERATION_FAILED", "message": "Failed to generate any questions."}
        )

    return questions