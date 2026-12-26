from app.db.chunks import best_chunks
from app.services.embeddings import embedder


def retrieve(user_id: int, question: str) -> list[tuple[int, str, str]]:
    return best_chunks(user_id, question, embedder().embed_query(question))
