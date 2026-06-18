from pydantic import BaseModel, field_validator
from typing import List, Optional
from datetime import datetime
import json

class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correct_answer: str
    explanation: Optional[str] = None

class QuizCreateRequest(BaseModel):
    subject_id: Optional[int] = None
    topic: str
    difficulty: str = "medium"  # easy, medium, hard

class QuizSubmitRequest(BaseModel):
    score: int

class QuizResponse(BaseModel):
    id: int
    user_id: int
    subject_id: Optional[int] = None
    topic: str
    difficulty: str
    questions: List[QuizQuestion]
    score: Optional[int] = None
    total_questions: int
    created_at: datetime

    @field_validator('questions', mode='before')
    @classmethod
    def parse_questions(cls, v):
        if isinstance(v, str):
            try:
                return json.loads(v)
            except:
                return []
        return v or []

    class Config:
        from_attributes = True
