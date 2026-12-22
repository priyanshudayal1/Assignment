from chunker import chunk_text


def check(chunks):
    assert chunks and all(c.strip() and len(c) <= 800 for c in chunks)


assert chunk_text("") == [] and chunk_text("  \n\n ") == []
assert chunk_text("short note") == ["short note"]

# long words, no spaces, many paragraphs, Windows line endings: all stay within the limit
for text in (
    "word " * 1000,
    "x" * 3000,
    "\n\n".join(["para " * 60] * 10),
    "\r\n\r\n".join(["line " * 100] * 5),
):
    check(chunk_text(text))

long = " ".join(f"w{i}" for i in range(600))
a, b = chunk_text(long)[:2]
assert b[:50] in a  # overlap

# small paragraphs are merged, line endings normalised
assert chunk_text("a\r\n\r\nb") == ["a\n\nb"]

# paragraphs are kept whole: two fit in one chunk, the third starts a later one
paras = [letter * 300 for letter in "abc"]
assert chunk_text("\n\n".join(paras))[0] == paras[0] + "\n\n" + paras[1]
