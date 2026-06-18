from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel
from backend.app.database.connection import get_db
from backend.app.models.task import Task
from backend.app.schemas.task import TaskCreate, TaskUpdate, TaskResponse
from backend.app.routes.dependencies import get_current_user
from backend.app.models.user import User
from backend.app.services.spaced_repetition import schedule_spaced_repetition_tasks

router = APIRouter(prefix="/tasks", tags=["tasks"])

class SpacedRepetitionRequest(BaseModel):
    subject_id: int
    topic: str
    start_date: Optional[datetime] = None

@router.get("", response_model=List[TaskResponse])
def get_tasks(
    subject_id: Optional[int] = None,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    query = db.query(Task).filter(Task.user_id == current_user.id)
    if subject_id is not None:
        query = query.filter(Task.subject_id == subject_id)
    return query.order_by(Task.due_date.asc()).all()

@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(task_in: TaskCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    new_task = Task(
        user_id=current_user.id,
        subject_id=task_in.subject_id,
        title=task_in.title,
        duration=task_in.duration,
        status=task_in.status,
        priority=task_in.priority,
        due_date=task_in.due_date
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task

@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    task_in: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    if task_in.title is not None:
        task.title = task_in.title
    if task_in.duration is not None:
        task.duration = task_in.duration
    if task_in.status is not None:
        task.status = task_in.status
    if task_in.priority is not None:
        task.priority = task_in.priority
    if task_in.due_date is not None:
        task.due_date = task_in.due_date
    if task_in.subject_id is not None:
        task.subject_id = task_in.subject_id
        
    db.commit()
    db.refresh(task)
    return task

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    db.delete(task)
    db.commit()
    return None

@router.post("/spaced-repetition", response_model=List[TaskResponse])
def create_spaced_repetition_tasks(
    req: SpacedRepetitionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    tasks = schedule_spaced_repetition_tasks(
        db=db,
        user_id=current_user.id,
        subject_id=req.subject_id,
        topic=req.topic,
        start_date=req.start_date
    )
    return tasks
