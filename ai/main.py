import functools
import logging

from fastapi import FastAPI, HTTPException, UploadFile
from faster_whisper import WhisperModel
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

import rag

app = FastAPI()
# This service trusts the user_id it is given, so only Express may call it.
# The host check stops a web page from reaching it by DNS rebinding.
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "ai"])


class Ingest(BaseModel):
    document_id: int
    text: str


class Ask(BaseModel):
    user_id: int
    question: str


@app.post("/ingest")
def ingest(body: Ingest):
    return {"chunks": rag.ingest(body.document_id, body.text)}


@app.post("/ask")
def ask(body: Ask):
    return StreamingResponse(rag.events(body.user_id, body.question), media_type="text/event-stream")


@functools.cache
def whisper():
    return WhisperModel("base.en", compute_type="int8")


@app.post("/transcribe")
def transcribe(audio: UploadFile):
    try:
        # vad_filter drops silence, which Whisper otherwise "hears" as words.
        segments, info = whisper().transcribe(audio.file, vad_filter=True)
    except Exception:
        logging.exception("could not decode audio")
        raise HTTPException(400, "Could not read that recording.")
    # A recorder stopped at 30 seconds can run slightly over.
    if info.duration > 31:
        raise HTTPException(400, "Recordings are limited to 30 seconds.")
    return {"text": " ".join(s.text.strip() for s in segments)}
