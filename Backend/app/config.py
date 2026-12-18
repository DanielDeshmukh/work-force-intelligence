from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Overseas Workforce Intelligence API"
    """When true: no JWT, no DB writes for user actions; seed data reads only."""
    flow_demo: bool = True
    secret_key: str = "owi-dev-secret-change-in-production"
    database_path: str = "owi.db"
    cors_origins: list[str] = [
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
    ]

    class Config:
        env_file = ".env"


settings = Settings()