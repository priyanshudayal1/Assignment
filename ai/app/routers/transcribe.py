from fastapi import APIRouter, HTTPException, UploadFile

from app.services import audio as audio_service

router = APIRouter()


@router.post("/transcribe")
def transcribe(audio: UploadFile):
    if audio.size > 5_000_000:
        raise HTTPException(400, audio_service.TOO_LONG)
    try:
        return {"text": audio_service.transcribe(audio.file)}
    except audio_service.AudioError as error:
        raise HTTPException(400, str(error)) from error
