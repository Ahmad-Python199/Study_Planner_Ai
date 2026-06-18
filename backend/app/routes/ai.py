from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
import json
from datetime import datetime, timedelta

from backend.app.database.connection import get_db
from backend.app.models.user import User
from backend.app.models.subject import Subject
from backend.app.models.task import Task
from backend.app.models.quiz import Quiz
from backend.app.models.study_plan import StudyPlan
from backend.app.models.chat import ChatMessage

from backend.app.schemas.study_plan import StudyPlanCreateRequest, StudyPlanResponse
from backend.app.schemas.quiz import QuizCreateRequest, QuizSubmitRequest, QuizResponse
from backend.app.schemas.chat import ChatRequest, ChatResponse
from backend.app.routes.dependencies import get_current_user
from backend.app.ai.ai_manager import AIManager

router = APIRouter(prefix="/ai", tags=["ai"])

@router.post("/generate-plan", response_model=StudyPlanResponse)
async def generate_plan(
    req: StudyPlanCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Fetch user's subjects
    subjects = db.query(Subject).filter(
        Subject.id.in_(req.subject_ids), 
        Subject.user_id == current_user.id
    ).all()
    
    if not subjects:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid subjects selected or subjects do not belong to user."
        )
        
    subjects_data = []
    for sub in subjects:
        try:
            ch_list = json.loads(sub.chapters) if sub.chapters else []
        except:
            ch_list = []
        subjects_data.append({
            "id": sub.id,
            "name": sub.name,
            "chapters": ch_list,
            "difficulty": sub.difficulty,
            "progress": sub.progress
        })
        
    # Generate study plan using AI
    exam_date_str = req.exam_date.strftime("%Y-%m-%d") if req.exam_date else None
    try:
        ai_plan = await AIManager.generate_plan(
            subjects_data=subjects_data,
            exam_date=exam_date_str,
            available_hours=req.available_hours,
            difficulty=req.difficulty
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"AI Plan Generation Failed: {str(e)}"
        )
    
    # Store in database
    db_plan = StudyPlan(
        user_id=current_user.id,
        subject_ids=json.dumps(req.subject_ids),
        exam_date=req.exam_date,
        available_hours=req.available_hours,
        difficulty=req.difficulty,
        generated_plan=json.dumps(ai_plan)
    )
    db.add(db_plan)
    db.commit()
    db.refresh(db_plan)
    return db_plan


@router.post("/apply-plan/{plan_id}", status_code=status.HTTP_201_CREATED)
def apply_plan(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Parses a generated study plan and populates the Task list with daily tasks.
    """
    plan = db.query(StudyPlan).filter(StudyPlan.id == plan_id, StudyPlan.user_id == current_user.id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Study plan not found")
        
    try:
        plan_data = json.loads(plan.generated_plan)
    except:
        raise HTTPException(status_code=400, detail="Invalid study plan data format")
        
    weekly_schedule = plan_data.get("weekly_schedule", {})
    created_tasks = []
    
    # Fetch current user subjects mapping by name for ID matching
    user_subjects = db.query(Subject).filter(Subject.user_id == current_user.id).all()
    sub_map = {s.name.lower().strip(): s.id for s in user_subjects}
    
    # Map weekdays to days from now
    today = datetime.utcnow()
    days_mapping = {
        "Monday": 0,
        "Tuesday": 1,
        "Wednesday": 2,
        "Thursday": 3,
        "Friday": 4,
        "Saturday": 5,
        "Sunday": 6
    }
    
    # We find today's weekday index (0 = Monday, etc.)
    current_weekday = today.weekday()
    
    for day_name, tasks_list in weekly_schedule.items():
        target_offset = days_mapping.get(day_name, 0)
        # Calculate due date for the next occurrence of this weekday
        day_difference = target_offset - current_weekday
        if day_difference < 0:
            day_difference += 7
        due_date = today + timedelta(days=day_difference)
        due_date = due_date.replace(hour=9, minute=0, second=0, microsecond=0)
        
        for task_item in tasks_list:
            sub_name = task_item.get("subject", "")
            sub_id = sub_map.get(sub_name.lower().strip())
            
            # Default subject if not matches
            if not sub_id and user_subjects:
                sub_id = user_subjects[0].id
                
            task = Task(
                user_id=current_user.id,
                subject_id=sub_id,
                title=task_item.get("task", f"Study {sub_name}"),
                duration=task_item.get("duration_minutes", 45),
                status="pending",
                priority="medium",
                due_date=due_date
            )
            db.add(task)
            created_tasks.append(task)
            
    db.commit()
    return {"message": f"Successfully applied study plan. Created {len(created_tasks)} tasks."}

from sqlalchemy import func

@router.post("/chat", response_model=ChatResponse)
async def chat(
    req: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Fetch last 5 messages for conversation context *within this session*
    history_messages = []
    if req.session_id:
        history_messages = db.query(ChatMessage).filter(
            ChatMessage.user_id == current_user.id,
            ChatMessage.session_id == req.session_id
        ).order_by(ChatMessage.created_at.desc()).limit(5).all()
        # Reverse to keep chronological order
        history_messages.reverse()
    
    # Map to manager expected history format
    history_data = []
    for msg in history_messages:
        history_data.append({"role": "user", "text": msg.message})
        history_data.append({"role": "model", "text": msg.response})
        
    ai_response = await AIManager.chat_assistant(req.message, history_data)
    
    # Handle session title generation
    session_title = req.session_title
    if req.session_id and not session_title:
        # Check if this session already has a title in db
        existing_msg = db.query(ChatMessage).filter(
            ChatMessage.user_id == current_user.id,
            ChatMessage.session_id == req.session_id
        ).first()
        if existing_msg and existing_msg.session_title:
            session_title = existing_msg.session_title
        else:
            # Generate title from first message
            session_title = req.message[:30] + ("..." if len(req.message) > 30 else "")
            
    db_msg = ChatMessage(
        user_id=current_user.id,
        session_id=req.session_id,
        session_title=session_title,
        message=req.message,
        response=ai_response
    )
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    return db_msg

@router.get("/chat/sessions")
def get_chat_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = db.query(
        ChatMessage.session_id,
        func.max(ChatMessage.session_title).label("title"),
        func.max(ChatMessage.created_at).label("last_active")
    ).filter(
        ChatMessage.user_id == current_user.id,
        ChatMessage.session_id.isnot(None)
    ).group_by(ChatMessage.session_id).order_by(func.max(ChatMessage.created_at).desc()).all()
    
    return [{"session_id": r[0], "title": r[1] or "New Conversation", "last_active": r[2]} for r in results]

@router.get("/chat/sessions/{session_id}", response_model=List[ChatResponse])
def get_session_messages(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(ChatMessage).filter(
        ChatMessage.user_id == current_user.id,
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at.asc()).all()

@router.delete("/chat/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chat_session(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db.query(ChatMessage).filter(
        ChatMessage.user_id == current_user.id,
        ChatMessage.session_id == session_id
    ).delete()
    db.commit()
    return None

@router.get("/chat-history", response_model=List[ChatResponse])
def get_chat_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(ChatMessage).filter(
        ChatMessage.user_id == current_user.id
    ).order_by(ChatMessage.created_at.asc()).all()

@router.delete("/chat-history", status_code=status.HTTP_204_NO_CONTENT)
def clear_chat_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db.query(ChatMessage).filter(ChatMessage.user_id == current_user.id).delete()
    db.commit()
    return None


@router.post("/generate-quiz", response_model=QuizResponse)
async def generate_quiz(
    req: QuizCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Retrieve subject name
    subject_name = "General Study"
    if req.subject_id:
        subject = db.query(Subject).filter(
            Subject.id == req.subject_id,
            Subject.user_id == current_user.id
        ).first()
        if subject:
            subject_name = subject.name
            
    try:
        questions = await AIManager.generate_quiz(
            subject_name=subject_name,
            topic=req.topic,
            difficulty=req.difficulty
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"AI Quiz Generation Failed: {str(e)}"
        )
    
    db_quiz = Quiz(
        user_id=current_user.id,
        subject_id=req.subject_id,
        topic=req.topic,
        difficulty=req.difficulty,
        questions=json.dumps(questions),
        score=None,
        total_questions=len(questions)
    )
    db.add(db_quiz)
    db.commit()
    db.refresh(db_quiz)
    return db_quiz

@router.post("/submit-quiz/{quiz_id}", response_model=QuizResponse)
def submit_quiz(
    quiz_id: int,
    req: QuizSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.user_id == current_user.id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
        
    quiz.score = req.score
    db.commit()
    db.refresh(quiz)
    return quiz

@router.get("/quiz-history", response_model=List[QuizResponse])
def get_quiz_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Quiz).filter(Quiz.user_id == current_user.id).order_by(Quiz.created_at.desc()).all()

@router.delete("/quiz/{quiz_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_quiz(
    quiz_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.user_id == current_user.id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    db.delete(quiz)
    db.commit()
    return None


@router.get("/weak-topics")
async def get_weak_topics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Gather database history
    subjects = db.query(Subject).filter(Subject.user_id == current_user.id).all()
    completed_tasks = db.query(Task).filter(
        Task.user_id == current_user.id, 
        Task.status == "completed"
    ).limit(30).all()
    quiz_history = db.query(Quiz).filter(
        Quiz.user_id == current_user.id,
        Quiz.score.isnot(None)
    ).limit(10).all()
    
    # Map to serializable structures
    sub_list = []
    for s in subjects:
        try:
            ch = json.loads(s.chapters) if s.chapters else []
        except:
            ch = []
        sub_list.append({
            "name": s.name,
            "difficulty": s.difficulty,
            "progress": s.progress,
            "chapters": ch
        })
        
    task_list = [{"title": t.title, "subject": t.subject.name if t.subject else "General", "duration": t.duration} for t in completed_tasks]
    quiz_list = [{"topic": q.topic, "score": q.score, "total": q.total_questions} for q in quiz_history]
    
    analysis = await AIManager.detect_weak_topics(
        completed_tasks=task_list,
        quiz_history=quiz_list,
        subjects=sub_list
    )
    return analysis
