import numpy as np

from app.db.connection import connect


def insert_chunks(document_id: int, chunks: list[str], vectors: list[list[float]]) -> None:
    with connect() as db:  # one transaction: all chunks or none
        db.cursor().executemany(
            "insert into chunks (document_id, content, embedding) values (%s, %s, %s)",
            [(document_id, c, np.array(v)) for c, v in zip(chunks, vectors, strict=True)],
        )


def nearest_chunks(user_id: int, vector: list[float], limit: int = 5) -> list[tuple[int, str, str]]:
    """(document id, document name, passage) of the chunks closest to the vector, from this user's documents only."""
    with connect() as db:
        return db.execute(
            """select d.id, d.name, c.content from chunks c join documents d on d.id = c.document_id
               where d.user_id = %s order by c.embedding <=> %s limit %s""",
            (user_id, np.array(vector), limit),
        ).fetchall()
