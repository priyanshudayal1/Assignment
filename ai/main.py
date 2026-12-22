import functools
import logging

import av
import numpy as np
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


TOO_LONG = "Recordings are limited to 30 seconds."
RATE = 16000  # samples per second Whisper expects
# What browsers record (webm, mp4, ogg) plus wav. FFmpeg also reads playlist formats that
# open other files and URLs, which an upload must never be able to do.
FFMPEG_OPTIONS = {"format_whitelist": "matroska,webm,mov,mp4,m4a,3gp,3g2,mj2,ogg,wav"}


def decode(file) -> np.ndarray:
    """Audio as mono 16 kHz floats. Stops early, so a small file cannot fill the memory."""
    resampler = av.AudioResampler(format="s16", layout="mono", rate=RATE)
    pieces, seconds = [np.zeros(0, np.int16)], 0.0
    with av.open(file, mode="r", options=FFMPEG_OPTIONS) as container:
        for frame in container.decode(audio=0):
            # Both checks come before resampling, which is where a hostile file would grow.
            if not 8000 <= frame.sample_rate <= 192_000:
                raise ValueError(f"unsupported sample rate {frame.sample_rate}")
            seconds += frame.samples / frame.sample_rate
            # A recorder stopped at 30 seconds can run slightly over.
            if seconds > 31:
                raise HTTPException(400, TOO_LONG)
            pieces.extend(piece.to_ndarray()[0] for piece in resampler.resample(frame))
    return np.concatenate(pieces).astype(np.float32) / 32768


@app.post("/transcribe")
def transcribe(audio: UploadFile):
    if audio.size > 5_000_000:
        raise HTTPException(400, TOO_LONG)
    try:
        samples = decode(audio.file)
    except HTTPException:
        raise
    except Exception:
        logging.exception("could not decode audio")
        raise HTTPException(400, "Could not read that recording.")
    if not samples.size:
        return {"text": ""}
    # vad_filter drops silence, which Whisper otherwise "hears" as words.
    segments, _ = whisper().transcribe(samples, vad_filter=True)
    return {"text": " ".join(s.text.strip() for s in segments)}
