import os
from pydantic_settings import BaseSettings

# Compute an absolute path to the DB so it works regardless of where uvicorn is launched
_backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # .../backend
_db_path = os.path.join(_backend_dir, "fitness_app.db")
_default_db_url = f"sqlite:///{_db_path}"

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Fitness API"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "b308c1ea-9c04-4c60-8f24-63304561b369")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 7 days
    DATABASE_URL: str = os.getenv("DATABASE_URL", _default_db_url)
    DEBUG: bool = os.getenv("DEBUG", "True").lower() in ["true", "1", "yes"]

settings = Settings()
