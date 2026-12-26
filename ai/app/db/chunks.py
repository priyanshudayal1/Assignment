import numpy as np

from app.db.connection import connect


def insert_chunks(document_id: int, chunks: list[str], vectors: list[list[float]]) -> None:
    with connect() as db:  # one transaction: all chunks or none
        db.cursor().executemany(
            "insert into chunks (document_id, content, embedding) values (%s, %s, %s)",
            [(document_id, c, np.array(v)) for c, v in zip(chunks, vectors, strict=True)],
        )


def best_chunks(user_id: int, question: str, vector: list[float], limit: int = 5) -> list[tuple[int, str, str]]:
    """(document id, document name, passage) of the best chunks for a question, from this user's documents only.

    Hybrid search: chunks are ranked by meaning (vector distance) and by shared words (full-text
    search), which catches exact codes and names such as "WH-101". The two rankings are merged by
    reciprocal rank fusion: a chunk scores 1 / (60 + position) in each list it appears in.
    """
    # ponytail: text is parsed on every question; add a stored tsvector column and GIN index if it gets slow
    with connect() as db:
        return db.execute(
            """with mine as (
                   select c.id, d.id as document_id, d.name, c.content, c.embedding
                   from chunks c join documents d on d.id = c.document_id
                   where d.user_id = %(user_id)s
               ),
               words as (  -- the question's words joined with OR; empty if it has none
                   select string_agg(quote_literal(lexeme), ' | ')::tsquery as query
                   from unnest(to_tsvector('english', %(question)s))
               ),
               ranked as (
                   select id, row_number() over (order by embedding <=> %(vector)s) as position
                   from mine
                   union all
                   select id, row_number() over (order by ts_rank_cd(to_tsvector('english', content), query) desc)
                   from mine, words
                   where to_tsvector('english', content) @@ query
               )
               select document_id, name, content
               from ranked join mine using (id)
               group by id, document_id, name, content
               order by sum(1.0 / (60 + position)) desc, id
               limit %(limit)s""",
            {"user_id": user_id, "question": question, "vector": np.array(vector), "limit": limit},
        ).fetchall()
