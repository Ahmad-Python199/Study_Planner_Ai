from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./study_planner.db"
    JWT_SECRET: str = "supersecretjwtkeyforstudyplanner123"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # AI Keys
    GEMINI_API_KEY: Optional[str] = None
    OPENROUTER_API_KEY: Optional[str] = None
    AI_PROVIDER: str = "gemini"  # "gemini" or "openrouter"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
