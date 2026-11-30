from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text

from app.api.deps import DBSession
from app.config import get_settings
from app.schemas.health import HealthRead

router = APIRouter(tags=["health"])


class LiveRead(BaseModel):
    status: str = "ok"


@router.get("/health/live", response_model=LiveRead)
def health_live() -> LiveRead:
    """Liveness: el proceso responde. No comprueba la base de datos."""
    return LiveRead()


@router.get("/health/ready", response_model=HealthRead)
def health_ready(db: DBSession) -> HealthRead:
    """Readiness: falla con 503 si la base de datos no responde."""
    try:
        db.execute(text("SELECT 1"))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="database unavailable",
        ) from exc

    return HealthRead(
        status="ok",
        environment=get_settings().environment,
        database="up",
    )


@router.get("/health", response_model=HealthRead)
def health(db: DBSession) -> HealthRead:
    """Estado informativo para la UI (mismo criterio que readiness)."""
    return health_ready(db)
