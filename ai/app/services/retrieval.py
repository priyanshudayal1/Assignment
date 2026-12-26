from app.db.chunks import nearest_chunks
from app.services.embeddings import embedder


def retrieve(user_id: int, question: str) -> list[tuple[int, str, str]]:
    return nearest_chunks(user_id, embedder().embed_query(question))
