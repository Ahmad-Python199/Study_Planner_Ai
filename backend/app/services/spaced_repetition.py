from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from backend.app.models.task import Task

def schedule_spaced_repetition_tasks(
    db: Session, 
    user_id: int, 
    subject_id: int, 
    topic: str, 
    start_date: Optional[datetime] = None
):
    """
    Schedules 4 tasks for a topic based on spaced repetition:
    Day 1 (Start Date): Learn topic (duration: 60m, priority: high)
    Day 3: Revision (duration: 30m, priority: medium)
    Day 7: Revision (duration: 30m, priority: medium)
    Day 14: Final review (duration: 45m, priority: high)
    """
    if not start_date:
        start_date = datetime.utcnow()

    intervals = [
        {"day": 0, "title": f"Learn: {topic}", "duration": 60, "priority": "high"},
        {"day": 2, "title": f"Spaced Revision 1: {topic}", "duration": 30, "priority": "medium"},
        {"day": 6, "title": f"Spaced Revision 2: {topic}", "duration": 30, "priority": "medium"},
        {"day": 13, "title": f"Final Review: {topic}", "duration": 45, "priority": "high"},
    ]

    created_tasks = []
    for step in intervals:
        due = start_date + timedelta(days=step["day"])
        # Set due time to a standard hour, e.g., 9:00 AM
        due = due.replace(hour=9, minute=0, second=0, microsecond=0)
        
        task = Task(
            user_id=user_id,
            subject_id=subject_id,
            title=step["title"],
            duration=step["duration"],
            status="pending",
            priority=step["priority"],
            due_date=due
        )
        db.add(task)
        created_tasks.append(task)
        
    db.commit()
    return created_tasks
