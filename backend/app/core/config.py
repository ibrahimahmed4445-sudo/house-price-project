from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """App configuration, loaded from environment variables / .env file."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "House Price Prediction API"
    api_version: str = "1.0.0"

    # Paths are relative to the backend/ directory (where uvicorn is run from)
    model_path: str = "models/house_price.pkl"
    locations_path: str = "app/locations.json"
    model_meta_path: str = "app/model_meta.json"

    # CORS: comma-separated list of allowed origins
    cors_origins: str = "http://localhost:5173"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def model_path_resolved(self) -> Path:
        return Path(self.model_path)

    @property
    def locations_path_resolved(self) -> Path:
        return Path(self.locations_path)

    @property
    def model_meta_path_resolved(self) -> Path:
        return Path(self.model_meta_path)


@lru_cache
def get_settings() -> Settings:
    return Settings()
