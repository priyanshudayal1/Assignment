from pydantic import BaseModel


class IngestRequest(BaseModel):
    document_id: int
    text: str


class AskRequest(BaseModel):
    user_id: int
    question: str
