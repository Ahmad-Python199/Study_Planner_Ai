from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.app.database.connection import Base

class StudyPlan(Base):
    __tablename__ = "study_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subject_ids = Column(String, nullable=False)  # JSON-encoded array of subject IDs used to generate
    exam_date = Column(DateTime, nullable=True)
    available_hours = Column(Float, nullable=False, default=2.0)
    difficulty = Column(String, nullable=False, default="medium")
    generated_plan = Column(String, nullable=False)  # JSON-encoded study plan schedule

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="study_plans")
