def compress_tree(nodes: list) -> list:
    if not nodes or not isinstance(nodes, list):
        return []

    out = []
    for n in nodes:
        if not isinstance(n, dict):
            continue

        text_val = n.get("text") or n.get("summary") or ""
        
        entry = {
            "node_id": n.get("node_id", "unknown"),
            "title": n.get("title", "Untitled"),
            "page": n.get("page_index", "?"),
            "summary": text_val[:80]  
        }
        
        if n.get("nodes") and isinstance(n["nodes"], list):
            entry["children"] = compress_tree(n["nodes"])
            
        out.append(entry)
        
    return out


def find_nodes_by_ids(tree: list, target_ids: list) -> list:
    if not tree or not target_ids:
        return []

    found = []
    target_set = set(target_ids) 

    def _search(nodes):
        for node in nodes:
            if not isinstance(node, dict):
                continue
            if node.get("node_id") in target_set:
                found.append(node)
            if node.get("nodes") and isinstance(node["nodes"], list):
                _search(node["nodes"])

    _search(tree)
    return found
def get_all_text_nodes(tree: list, min_length: int = 100) -> list:
    text_nodes = []
    def _walk(nodes):
        if not nodes: return
        for node in nodes:
            if not isinstance(node, dict):
                continue
            text = node.get("text", "")
            if text and len(text) > min_length:
                text_nodes.append(node)
            if node.get("nodes"):
                _walk(node["nodes"])
    _walk(tree)
    return text_nodes