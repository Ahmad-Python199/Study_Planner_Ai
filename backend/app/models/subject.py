from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.app.database.connection import Base

class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    chapters = Column(String, nullable=True)  # JSON-encoded list of chapter strings
    difficulty = Column(String, nullable=False, default="medium")  # easy, medium, hard
    exam_date = Column(DateTime, nullable=True)
    progress = Column(Float, default=0.0)  # Completion percentage 0 to 100

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="subjects")
    tasks = relationship("Task", back_populates="subject", cascade="all, delete-orphan")
