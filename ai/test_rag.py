"""Run: docker compose run --rm ai python test_rag.py  (no network, no database needed)"""
import json

from google.genai import errors

import rag

P = [("a.md", "alpha"), ("b.md", "beta")]

# cited numbers map back to passages: once each, out of range ignored
assert rag.cited("x [2] y [2] [9] [0]", len(P)) == [2]
# nothing valid cited: show everything that was retrieved
assert rag.cited("no numbers", len(P)) == [1, 2]
# the not-found sentence never shows sources
assert rag.cited(rag.NOT_FOUND, len(P)) == []


class Chunk:
    def __init__(self, text):
        self.text = text


def fake(replies):
    """replies: model name -> list of strings and exceptions, in stream order"""

    def stream(model, **_):
        for item in replies[model]:
            if isinstance(item, Exception):
                raise item
            yield Chunk(item)

    models = type("Models", (), {"generate_content_stream": staticmethod(stream)})()
    client = type("Client", (), {"models": models})()
    rag.gemini = lambda: client


def error(code):
    return errors.APIError(code, {"error": {"message": "boom"}})


def events(replies, passages=P):
    fake(replies)
    rag.retrieve = lambda user_id, question: passages
    return [json.loads(e.removeprefix("data: ")) for e in rag.events(1, "q")]


first, backup = rag.MODELS
done = {"type": "done"}

got = events({first: ["yes [1]"]})
assert got == [{"type": "text", "text": "yes [1]"}, {"type": "source", "name": "a.md", "passage": "alpha", "number": 1}, done], got

# overloaded before any text: the backup model answers
got = events({first: [error(503)], backup: [rag.NOT_FOUND]})
assert got == [{"type": "text", "text": rag.NOT_FOUND}, done], got

# failure after text started, a non-retryable error, or an empty reply: error event
for replies in ({first: ["par", error(503)]}, {first: [error(400)]}, {first: []}):
    assert events(replies)[-1]["type"] == "error", replies

# no passages: answer without calling the model at all
got = events({}, passages=[])
assert got == [{"type": "text", "text": rag.NOT_FOUND}, done], got

print("ok")
