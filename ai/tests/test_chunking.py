import pytest

from app.services.chunking import chunk_text


def test_blank_and_short():
    assert chunk_text("") == [] and chunk_text("  \n\n ") == []
    assert chunk_text("short note") == ["short note"]


@pytest.mark.parametrize(
    "text",
    ["word " * 1000, "x" * 3000, "\n\n".join(["para " * 60] * 10), "\r\n\r\n".join(["line " * 100] * 5)],
    ids=["words", "no-spaces", "paragraphs", "windows-endings"],
)
def test_chunks_stay_within_limit(text):
    chunks = chunk_text(text)
    assert chunks and all(c.strip() and len(c) <= 800 for c in chunks)


def test_overlap():
    a, b = chunk_text(" ".join(f"w{i}" for i in range(600)))[:2]
    assert b[:50] in a


def test_paragraphs_are_merged_and_kept_whole():
    assert chunk_text("a\r\n\r\nb") == ["a\n\nb"]
    paras = [letter * 300 for letter in "abc"]
    assert chunk_text("\n\n".join(paras))[0] == paras[0] + "\n\n" + paras[1]
