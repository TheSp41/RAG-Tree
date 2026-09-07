import time
from pageindex import PageIndexClient
from app.core.config import settings

pi_client = PageIndexClient(api_key=settings.PAGEINDEX_API_KEY)

def upload_and_index_pdf(file_path: str) -> str:
    result = pi_client.submit_document(file_path)
    doc_id = result["doc_id"]
    while True:
        status_result = pi_client.get_document(doc_id)
        status = status_result.get("status")
        if status == "completed":
            break
        elif status == "failed":
            raise Exception("PageIndex processing failed. Check your PDF format.")
        
        time.sleep(5)
        
    return doc_id

def get_document_tree(doc_id: str) -> list:
    tree_result = pi_client.get_tree(doc_id, node_summary=True)
    return tree_result.get("result", [])