import os

class Settings:
    PROJECT_NAME: str = "SmartLearn - Educational Resource Recommendation & LMS"
    PROJECT_VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "smartlearn_super_secret_jwt_key_2026_education_platform")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # SQLite default, or configure PostgreSQL/MySQL via DATABASE_URL
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./smartlearn.db")

settings = Settings()
