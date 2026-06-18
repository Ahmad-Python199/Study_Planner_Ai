from pydantic import BaseModel, field_validator
from typing import List, Optional
from datetime import datetime
import json

class SubjectBase(BaseModel):
    name: str
    chapters: List[str] = []
    difficulty: str = "medium"
    exam_date: Optional[datetime] = None
    progress: float = 0.0

class SubjectCreate(BaseModel):
    name: str
    chapters: List[str] = []
    difficulty: str = "medium"  # easy, medium, hard
    exam_date: Optional[datetime] = None

class SubjectUpdate(BaseModel):
    name: Optional[str] = None
    chapters: Optional[List[str]] = None
    difficulty: Optional[str] = None
    exam_date: Optional[datetime] = None
    progress: Optional[float] = None

class SubjectResponse(BaseModel):
    id: int
    user_id: int
    name: str
    chapters: List[str] = []
    difficulty: str
    exam_date: Optional[datetime] = None
    progress: float
    created_at: datetime

    @field_validator('chapters', mode='before')
    @classmethod
    def parse_chapters(cls, v):
        if isinstance(v, str):
            try:
                return json.loads(v)
            except:
                return [ch.strip() for ch in v.split(",") if ch.strip()]
        return v or []

    class Config:
        from_attributes = True
