import os
import shutil
import uuid # <-- Add this import
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.pdf_parser import upload_and_index_pdf

router = APIRouter()

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    temp_file_path = f"temp_{file.filename}"
    
    try:
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # 1. Get the document ID string from your parser
        doc_id = upload_and_index_pdf(temp_file_path)
        
        # 2. Generate a unique ID for this new chat session
        chat_id = str(uuid.uuid4())
        
        # 3. Return the exact dictionary structure your Next.js frontend expects
        return {
            "success": True, 
            "documentId": doc_id, 
            "chatId": chat_id, 
            "title": file.filename
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)