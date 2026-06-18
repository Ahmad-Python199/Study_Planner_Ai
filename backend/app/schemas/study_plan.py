from pydantic import BaseModel, field_validator
from typing import List, Optional, Any
from datetime import datetime
import json

class StudyPlanCreateRequest(BaseModel):
    subject_ids: List[int]
    exam_date: Optional[datetime] = None
    available_hours: float = 2.0
    difficulty: str = "medium"

class StudyPlanResponse(BaseModel):
    id: int
    user_id: int
    subject_ids: List[int]
    exam_date: Optional[datetime] = None
    available_hours: float
    difficulty: str
    generated_plan: Any  # Decoded JSON representing schedule
    created_at: datetime

    @field_validator('subject_ids', mode='before')
    @classmethod
    def parse_subject_ids(cls, v):
        if isinstance(v, str):
            try:
                return json.loads(v)
            except:
                return []
        return v or []

    @field_validator('generated_plan', mode='before')
    @classmethod
    def parse_generated_plan(cls, v):
        if isinstance(v, str):
            try:
                return json.loads(v)
            except:
                return {"error": "Could not parse plan contents", "raw": v}
        return v or {}

    class Config:
        from_attributes = True
