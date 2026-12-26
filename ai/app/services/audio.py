import functools
import logging
from typing import BinaryIO

import av
import numpy as np
from faster_whisper import WhisperModel

TOO_LONG = "Recordings are limited to 30 seconds."
UNREADABLE = "Could not read that recording."
RATE = 16000  # samples per second Whisper expects
# What browsers record (webm, mp4, ogg) plus wav. FFmpeg also reads playlist formats that
# open other files and URLs, which an upload must never be able to do.
FFMPEG_OPTIONS = {"format_whitelist": "matroska,webm,mov,mp4,m4a,3gp,3g2,mj2,ogg,wav"}


class AudioError(Exception):
    """A recording we refuse. The message is meant for the user."""


@functools.cache
def whisper() -> WhisperModel:
    return WhisperModel("base.en", compute_type="int8")


def decode(file: BinaryIO) -> np.ndarray:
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
                raise AudioError(TOO_LONG)
            pieces.extend(piece.to_ndarray()[0] for piece in resampler.resample(frame))
    return np.concatenate(pieces).astype(np.float32) / 32768


def transcribe(file: BinaryIO) -> str:
    try:
        samples = decode(file)
    except AudioError:
        raise
    except Exception as error:
        logging.exception("could not decode audio")
        raise AudioError(UNREADABLE) from error
    if not samples.size:
        return ""
    # vad_filter drops silence, which Whisper otherwise "hears" as words.
    segments, _ = whisper().transcribe(samples, vad_filter=True)
    return " ".join(s.text.strip() for s in segments)
