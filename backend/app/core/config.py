# Application settings.
import os


class Settings:
    APP_NAME: str = "GATESYNC API"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./gatesync.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "gatesync-dev-secret-change-in-prod")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 720
    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:4173,http://127.0.0.1:4173",
        ).split(",")
        if origin.strip()
    ]


settings = Settings()
