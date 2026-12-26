from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.schemas.requests import AskRequest
from app.services import answer

router = APIRouter()


@router.post("/ask")
def ask(body: AskRequest):
    return StreamingResponse(answer.events(body.user_id, body.question), media_type="text/event-stream")
