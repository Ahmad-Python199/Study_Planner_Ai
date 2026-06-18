from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import json
from backend.app.database.connection import get_db
from backend.app.models.subject import Subject
from backend.app.schemas.subject import SubjectCreate, SubjectUpdate, SubjectResponse
from backend.app.routes.dependencies import get_current_user
from backend.app.models.user import User

router = APIRouter(prefix="/subjects", tags=["subjects"])

@router.get("", response_model=List[SubjectResponse])
def get_subjects(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    subjects = db.query(Subject).filter(Subject.user_id == current_user.id).all()
    return subjects

@router.post("", response_model=SubjectResponse, status_code=status.HTTP_201_CREATED)
def create_subject(subject_in: SubjectCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Serialize chapters list to JSON string
    chapters_str = json.dumps(subject_in.chapters)
    
    new_subject = Subject(
        user_id=current_user.id,
        name=subject_in.name,
        chapters=chapters_str,
        difficulty=subject_in.difficulty,
        exam_date=subject_in.exam_date,
        progress=0.0
    )
    db.add(new_subject)
    db.commit()
    db.refresh(new_subject)
    return new_subject

@router.put("/{subject_id}", response_model=SubjectResponse)
def update_subject(
    subject_id: int,
    subject_in: SubjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    subject = db.query(Subject).filter(Subject.id == subject_id, Subject.user_id == current_user.id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    
    if subject_in.name is not None:
        subject.name = subject_in.name
    if subject_in.chapters is not None:
        subject.chapters = json.dumps(subject_in.chapters)
    if subject_in.difficulty is not None:
        subject.difficulty = subject_in.difficulty
    if subject_in.exam_date is not None:
        subject.exam_date = subject_in.exam_date
    if subject_in.progress is not None:
        subject.progress = subject_in.progress
        
    db.commit()
    db.refresh(subject)
    return subject

@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(subject_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    subject = db.query(Subject).filter(Subject.id == subject_id, Subject.user_id == current_user.id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
        
    db.delete(subject)
    db.commit()
    return None
