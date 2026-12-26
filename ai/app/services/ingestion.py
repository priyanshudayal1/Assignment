from app.db.chunks import insert_chunks
from app.services.chunking import chunk_text
from app.services.embeddings import embedder


def ingest(document_id: int, text: str) -> int:
    chunks = chunk_text(text)
    insert_chunks(document_id, chunks, embedder().embed_documents(chunks))
    return len(chunks)
