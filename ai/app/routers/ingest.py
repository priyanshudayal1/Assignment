from fastapi import APIRouter

from app.schemas.requests import IngestRequest
from app.services import ingestion

router = APIRouter()


@router.post("/ingest")
def ingest(body: IngestRequest):
    return {"chunks": ingestion.ingest(body.document_id, body.text)}
