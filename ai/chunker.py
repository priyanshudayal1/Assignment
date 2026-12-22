def chunk_text(text: str) -> list[str]:
    """Split a document into chunks of at most 800 characters for embedding."""
    # TEMPORARY: author replaces this with paragraph merging (about 150 overlap).
    text = text.replace("\r\n", "\n")
    windows = (text[i : i + 800] for i in range(0, len(text), 650))
    return [w.strip() for w in windows if w.strip()]
