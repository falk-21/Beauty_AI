from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "Aura Beauty AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = "your-super-secret-key-for-jwt-change-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 7 days
    
    # Database
    POSTGRES_SERVER: str = "localhost" # overridden by docker to "db"
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = "postgres"
    POSTGRES_DB: str = "beauty_ai"
    SQLALCHEMY_DATABASE_URI: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        if not self.SQLALCHEMY_DATABASE_URI:
            import os
            db_url = os.getenv("DATABASE_URL")
            if db_url:
                self.SQLALCHEMY_DATABASE_URI = db_url
            else:
                self.SQLALCHEMY_DATABASE_URI = "sqlite:///./beauty_ai.db"

    class Config:
        case_sensitive = True

settings = Settings()
