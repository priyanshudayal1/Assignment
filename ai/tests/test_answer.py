"""No network and no database needed."""

import json

import pytest
from langchain_core.messages import AIMessageChunk
from langchain_core.runnables import RunnableGenerator

from app.core.config import get_settings
from app.services import answer, llm, retrieval

PASSAGES = [(7, "a.md", "alpha"), (8, "b.md", "beta")]
FIRST, BACKUP = get_settings().llm_models
DONE = {"type": "done"}


@pytest.mark.parametrize(
    ("text", "count", "expected"),
    [
        ("x [2] y [2] [9] [0]", 2, [2]),  # once each, out of range ignored
        ("no numbers", 2, [1, 2]),  # nothing valid cited: show everything retrieved
        ("x [3, 1] y [2]", 3, [3, 1, 2]),
        (answer.NOT_FOUND, 2, []),
        (answer.NOT_FOUND + " [1]", 2, []),
        (answer.NOT_FOUND.replace("'", "\u2019"), 2, []),
    ],
)
def test_cited(text, count, expected):
    assert answer.cited(text, count) == expected


@pytest.fixture
def run(monkeypatch):
    def _run(replies, passages=PASSAGES):
        """replies: model name -> list of strings and exceptions, in stream order"""

        def chat_model(name):
            def stream(_):
                for item in replies[name]:
                    if isinstance(item, Exception):
                        raise item
                    yield AIMessageChunk(content=item)

            return RunnableGenerator(stream)

        monkeypatch.setattr(llm, "chat_model", chat_model)
        monkeypatch.setattr(retrieval, "retrieve", lambda user_id, question: passages)
        return [json.loads(e.removeprefix("data: ")) for e in answer.events(1, "q")]

    return _run


def test_answer_with_source(run):
    assert run({FIRST: ["yes [1]"], BACKUP: []}) == [
        {"type": "text", "text": "yes [1]"},
        {"type": "source", "number": 1, "document_id": 7, "name": "a.md", "passage": "alpha"},
        DONE,
    ]


def test_backup_answers_when_first_fails_early(run):
    got = run({FIRST: [RuntimeError("503")], BACKUP: [answer.NOT_FOUND]})
    assert got == [{"type": "text", "text": answer.NOT_FOUND}, DONE]


@pytest.mark.parametrize(
    "replies",
    [
        {FIRST: ["par", RuntimeError("503")], BACKUP: ["must not be used"]},
        {FIRST: [RuntimeError("400")], BACKUP: [RuntimeError("400")]},
        {FIRST: [""], BACKUP: []},
    ],
    ids=["fails-midway", "both-fail", "empty-reply"],
)
def test_error_event(run, replies):
    got = run(replies)
    assert got[-1]["type"] == "error", got
    assert "must not be used" not in str(got)


def test_no_passages_skips_the_model(run):
    assert run({}, passages=[]) == [{"type": "text", "text": answer.NOT_FOUND}, DONE]


def test_model_call_has_a_timeout():
    assert llm.chat_model(FIRST).timeout == 30
