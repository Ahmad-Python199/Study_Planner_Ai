from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    session_title: Optional[str] = None

class ChatResponse(BaseModel):
    id: int
    user_id: int
    message: str
    response: str
    session_id: Optional[str] = None
    session_title: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
