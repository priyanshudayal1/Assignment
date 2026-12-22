from langchain_text_splitters import RecursiveCharacterTextSplitter

# Splits on paragraphs first, then lines, then words, so passages stay readable.
splitter = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=150)


def chunk_text(text: str) -> list[str]:
    """Split a document into chunks of at most 800 characters for embedding."""
    return splitter.split_text(text.replace("\r\n", "\n"))
