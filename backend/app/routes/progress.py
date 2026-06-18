from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Dict, Any

from backend.app.database.connection import get_db
from backend.app.models.user import User
from backend.app.models.subject import Subject
from backend.app.models.task import Task
from backend.app.models.quiz import Quiz
from backend.app.routes.dependencies import get_current_user

router = APIRouter(prefix="/progress", tags=["progress"])

@router.get("")
def get_progress_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    
    # 1. Subject Progress Ratios
    subjects = db.query(Subject).filter(Subject.user_id == current_user.id).all()
    subject_details = []
    total_progress_sum = 0.0
    for s in subjects:
        subject_details.append({
            "id": s.id,
            "name": s.name,
            "progress": s.progress,
            "difficulty": s.difficulty,
            "exam_date": s.exam_date
        })
        total_progress_sum += s.progress
        
    avg_subject_progress = (total_progress_sum / len(subjects)) if subjects else 0.0

    # 2. Total Study Hours from Completed Tasks
    completed_tasks = db.query(Task).filter(
        Task.user_id == current_user.id,
        Task.status == "completed"
    ).all()
    
    total_study_minutes = sum(t.duration for t in completed_tasks)
    total_study_hours = round(total_study_minutes / 60.0, 1)

    # 3. Tasks Stats
    total_tasks_count = db.query(Task).filter(Task.user_id == current_user.id).count()
    completed_tasks_count = len(completed_tasks)
    pending_tasks_count = total_tasks_count - completed_tasks_count

    # 4. Weekly study hour distribution (Bar chart data)
    # Group completed tasks by day of the week for the past 7 days
    today = datetime.utcnow().date()
    past_7_days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    
    weekly_hours_distribution = []
    for day in past_7_days:
        day_start = datetime.combine(day, datetime.min.time())
        day_end = datetime.combine(day, datetime.max.time())
        
        day_completed = db.query(Task).filter(
            Task.user_id == current_user.id,
            Task.status == "completed",
            Task.due_date >= day_start,
            Task.due_date <= day_end
        ).all()
        
        day_minutes = sum(t.duration for t in day_completed)
        weekly_hours_distribution.append({
            "day": day.strftime("%a"),  # e.g., Mon, Tue
            "date": day.strftime("%Y-%m-%d"),
            "hours": round(day_minutes / 60.0, 2)
        })

    # 5. Streak Calculator
    # A streak is consecutive days with at least one task completed.
    # Find all unique dates on which the user completed a task.
    completed_dates = db.query(Task.due_date).filter(
        Task.user_id == current_user.id,
        Task.status == "completed",
        Task.due_date.isnot(None)
    ).all()
    
    unique_completed_days = sorted(list(set(d[0].date() for d in completed_dates)), reverse=True)
    
    streak = 0
    if unique_completed_days:
        # Check if the most recent completed task was today or yesterday
        if unique_completed_days[0] == today or unique_completed_days[0] == today - timedelta(days=1):
            streak = 1
            current_day = unique_completed_days[0]
            for next_day in unique_completed_days[1:]:
                if current_day - next_day == timedelta(days=1):
                    streak += 1
                    current_day = next_day
                else:
                    break
                    
    # 6. Upcoming Exams
    upcoming_exams = []
    for s in subjects:
        if s.exam_date and s.exam_date.date() >= today:
            upcoming_exams.append({
                "subject": s.name,
                "exam_date": s.exam_date,
                "days_remaining": (s.exam_date.date() - today).days
            })
    upcoming_exams = sorted(upcoming_exams, key=lambda x: x["days_remaining"])[:3]

    return {
        "overall_progress": round(avg_subject_progress, 1),
        "total_study_hours": total_study_hours,
        "completed_tasks_count": completed_tasks_count,
        "pending_tasks_count": pending_tasks_count,
        "active_streak": streak,
        "subjects": subject_details,
        "upcoming_exams": upcoming_exams,
        "weekly_hours_distribution": weekly_hours_distribution
    }
