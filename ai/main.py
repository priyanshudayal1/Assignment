from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

import rag

app = FastAPI()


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
