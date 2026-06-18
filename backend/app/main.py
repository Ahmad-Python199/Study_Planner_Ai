from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from backend.app.database.connection import engine, Base
from backend.app.routes import auth, subjects, tasks, ai, progress
from backend.app.config import settings

from sqlalchemy import text

# Create all database tables (fallback migrations)
Base.metadata.create_all(bind=engine)

# Dynamic migrations for new chat session columns
with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE chat_messages ADD COLUMN session_id VARCHAR;"))
        conn.commit()
    except Exception:
        pass
    try:
        conn.execute(text("ALTER TABLE chat_messages ADD COLUMN session_title VARCHAR;"))
        conn.commit()
    except Exception:
        pass

app = FastAPI(
    title="StudyAI Planner API",
    description="Backend API for the StudyAI Planner application.",
    version="1.0.0"
)

# Setup CORS middleware
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "*"  # Development fallback
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(subjects.router)
app.include_router(tasks.router)
app.include_router(ai.router)
app.include_router(progress.router)

@app.get("/")
def health_check():
    return {
        "status": "healthy",
        "app": "StudyAI Planner",
        "configured_ai_provider": settings.AI_PROVIDER,
        "gemini_configured": bool(settings.GEMINI_API_KEY),
        "openrouter_configured": bool(settings.OPENROUTER_API_KEY)
    }
