"""Run: docker compose run --rm ai python test_rag.py  (no network, no database needed)"""
import json

from langchain_core.messages import AIMessageChunk
from langchain_core.runnables import RunnableGenerator

import rag

P = [("a.md", "alpha"), ("b.md", "beta")]

# cited numbers map back to passages: once each, out of range ignored
assert rag.cited("x [2] y [2] [9] [0]", len(P)) == [2]
# nothing valid cited: show everything that was retrieved
assert rag.cited("no numbers", len(P)) == [1, 2]
# several numbers in one bracket all count
assert rag.cited("x [3, 1] y [2]", 3) == [3, 1, 2]
# the not-found sentence never shows sources, even with a stray number or a curly apostrophe
assert rag.cited(rag.NOT_FOUND + " [1]", len(P)) == []
assert rag.cited(rag.NOT_FOUND.replace("'", "\u2019"), len(P)) == []
assert rag.cited(rag.NOT_FOUND, len(P)) == []


def fake(replies):
    """replies: model name -> list of strings and exceptions, in stream order"""

    def chat_model(name):
        def stream(_):
            for item in replies[name]:
                if isinstance(item, Exception):
                    raise item
                yield AIMessageChunk(content=item)

        return RunnableGenerator(stream)

    rag.chat_model = chat_model


def events(replies, passages=P):
    fake(replies)
    rag.retrieve = lambda user_id, question: passages
    return [json.loads(e.removeprefix("data: ")) for e in rag.events(1, "q")]


first, backup = rag.MODELS
done = {"type": "done"}

got = events({first: ["yes [1]"]})
assert got == [{"type": "text", "text": "yes [1]"}, {"type": "source", "name": "a.md", "passage": "alpha", "number": 1}, done], got

# first model fails before any text: the backup model answers
got = events({first: [RuntimeError("503")], backup: [rag.NOT_FOUND]})
assert got == [{"type": "text", "text": rag.NOT_FOUND}, done], got

# failure after text started, both models failing, or an empty reply: error event
for replies in (
    {first: ["par", RuntimeError("503")], backup: ["must not be used"]},
    {first: [RuntimeError("400")], backup: [RuntimeError("400")]},
    {first: [""]},
):
    got = events(replies)
    assert got[-1]["type"] == "error", (replies, got)
    assert "must not be used" not in str(got), got

# no passages: answer without calling the model at all
got = events({}, passages=[])
assert got == [{"type": "text", "text": rag.NOT_FOUND}, done], got

print("ok")
