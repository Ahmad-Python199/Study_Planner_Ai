from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TaskBase(BaseModel):
    title: str
    duration: int = 30  # minutes
    status: str = "pending"  # pending, in_progress, completed
    priority: str = "medium"  # low, medium, high
    due_date: Optional[datetime] = None

class TaskCreate(TaskBase):
    subject_id: Optional[int] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    duration: Optional[int] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[datetime] = None
    subject_id: Optional[int] = None

class TaskResponse(TaskBase):
    id: int
    user_id: int
    subject_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True
