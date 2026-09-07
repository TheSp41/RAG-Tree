import json
from pydantic import BaseModel, Field
from langchain_groq import ChatGroq
from fastapi import HTTPException, status
from app.core.config import settings
from app.services.retriever import compress_tree, find_nodes_by_ids

class TreeSearchResponse(BaseModel):
    thinking: str = Field(description="Step-by-step reasoning for why these nodes were chosen.")
    node_list: list[str] = Field(description="The list of relevant node IDs containing the answer.")

llm = ChatGroq(
    model="openai/gpt-oss-20b",
    temperature=0.1,  
    api_key=settings.GROQ_API_KEY
)

structured_llm = llm.with_structured_output(TreeSearchResponse)

def custom_vectorless_rag(query: str, tree: list) -> dict:
    """
    Full End-to-End Vectorless RAG Pipeline:
    1. Reason over Tree (Groq + Pydantic) - Returns target node_ids
    2. Retrieve text from tree - Extracts context for selected node_ids
    3. Generate Answer (Groq) - Returns grounded answer with page citations
    """
    if not query:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "EMPTY_QUERY", "message": "Query cannot be empty."}
        )
    if not tree:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "INVALID_TREE", "message": "Document tree cannot be empty."}
        )

    compressed_tree = compress_tree(tree)
    search_prompt = f"""You are a document analyst. Identify which node IDs most likely contain the answer to the query.

Query: {query}
Document Tree:
{json.dumps(compressed_tree, indent=2)}"""

    try:
        search_result: TreeSearchResponse = structured_llm.invoke([("human", search_prompt)])
        target_ids = search_result.node_list
        thinking_process = search_result.thinking
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"code": "TREE_SEARCH_FAILED", "message": f"LLM failed to analyze tree: {str(e)}"}
        )

    nodes = find_nodes_by_ids(tree, target_ids)
    if not nodes:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"code": "NO_RELEVANT_SECTIONS", "message": "I couldn't find relevant sections in the document to answer your question."}
        )

    context_parts = [
        f"[Section: '{n['title']}' | Page {n.get('page_index', '?')}]\n{n.get('text', '')}"
        for n in nodes
    ]
    context = "\n\n---\n\n".join(context_parts)
    
    # UPDATED: Much stricter generation prompt with an explicit escape hatch
    gen_prompt = f"""You are a strict document assistant. Answer the user's question relying STRICTLY AND ONLY on the provided context.

CRITICAL RULES:
1. If the provided context does not contain enough information to fully answer the question, you MUST say exactly: "The provided document does not contain enough information to answer this question."
2. DO NOT use your internal training data or outside knowledge to define terms or fill in gaps. 
3. For every claim you make based on the context, cite the section title and page number in parentheses.

Question: {query}

Context:
{context}"""

    try:
        gen_msg = llm.invoke([
            ("system", "You are a strict document assistant. You answer questions based ONLY on the text provided to you, and never use outside knowledge."),
            ("human", gen_prompt)
        ])
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"code": "GENERATION_FAILED", "message": f"LLM failed to generate answer: {str(e)}"}
        )

    return {
        "answer": gen_msg.content,
        "target_ids": target_ids,
        "thinking": thinking_process
    }