import functools

from fastembed import TextEmbedding
from langchain_core.embeddings import Embeddings


class FastEmbed(Embeddings):
    """LangChain embeddings on the local fastembed model.

    LangChain's own wrapper lives in langchain-community, which is being discontinued.
    """

    def __init__(self):
        self.model = TextEmbedding("BAAI/bge-small-en-v1.5")

    def embed_documents(self, texts):
        return [vector.tolist() for vector in self.model.embed(texts)]

    def embed_query(self, text):
        return next(iter(self.model.query_embed(text))).tolist()


@functools.cache
def embedder() -> FastEmbed:
    return FastEmbed()
