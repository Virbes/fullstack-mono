from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# .env en la raíz del monorepo (un nivel por encima de backend/)
_ROOT_ENV = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(_ROOT_ENV, ".env"),
        extra="ignore",
    )

    app_name: str = "Virsato Monorepo"
    environment: str = "development"

    # Por defecto apunta a Postgres publicado por Compose en tu máquina.
    # Dentro de Docker/Kubernetes se sobrescribe con DATABASE_URL.
    database_url: str = "postgresql+psycopg://app:app@localhost:5432/app"

    # Lista separada por comas ("" = sin CORS, mismo origen)
    cors_origins: str = "http://localhost:5173"
    seed_data: bool = False

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
