import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    gemini_api_key: str = ""
    google_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash-lite"
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    database_path: str = str(BASE_DIR / "data" / "workshop.db")
    ai_timeout_seconds: int = 35

    @property
    def resolved_gemini_key(self) -> str:
        for candidate in (
            self.gemini_api_key,
            self.google_api_key,
            os.getenv("GEMINI_API_KEY", ""),
            os.getenv("GOOGLE_API_KEY", ""),
        ):
            clean = (candidate or "").strip()
            if clean and not clean.startswith("your_"):
                return clean
        return ""

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def has_live_ai(self) -> bool:
        return bool(self.resolved_gemini_key)


def get_settings() -> Settings:
    return Settings()
