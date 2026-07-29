"""
Router de verificación de estado del servicio (health check).
Útil para monitoreo, orquestadores (Docker/K8s) y CI/CD.
"""

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.schemas.common import HealthCheckResponse

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("", response_model=HealthCheckResponse)
def health_check() -> HealthCheckResponse:
    """Verifica que la API esté corriendo."""
    return HealthCheckResponse(status="ok", environment=settings.ENVIRONMENT)


@router.get("/db", response_model=HealthCheckResponse)
def health_check_db(db: Session = Depends(get_db)) -> HealthCheckResponse:
    """Verifica que la API pueda conectarse correctamente a PostgreSQL."""
    db.execute(text("SELECT 1"))
    return HealthCheckResponse(status="db-ok", environment=settings.ENVIRONMENT)
