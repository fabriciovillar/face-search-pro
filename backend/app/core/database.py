"""
    Configuración de la conexión a la base de datos PostgreSQL usando SQLAlchemy.
    """

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings

engine = create_engine(
        settings.sqlalchemy_database_uri,
        pool_pre_ping=True,
        future=True,
    )

SessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
        future=True,
    )


class Base(DeclarativeBase):
        """Clase base declarativa para todos los modelos ORM."""
        pass


def get_db() -> Generator:
    """
    Dependency de FastAPI que provee una sesión de base de datos
    y garantiza que se cierre correctamente al finalizar la request.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()