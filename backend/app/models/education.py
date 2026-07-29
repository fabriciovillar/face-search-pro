"""
Modelo: EducationRecord (historial educativo de una persona).

Cada registro representa una etapa educativa (colegio, instituto y/o
universidad con carrera) y su estado académico.
"""

import uuid

from sqlalchemy import Enum as SAEnum, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.enums import AcademicStatus


def _enum_values(enum_cls):
    return [e.value for e in enum_cls]


class EducationRecord(Base):
    __tablename__ = "education_records"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    person_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("persons.id", ondelete="CASCADE"), nullable=False
    )
    school: Mapped[str | None] = mapped_column(String(255), nullable=True)
    institute: Mapped[str | None] = mapped_column(String(255), nullable=True)
    university: Mapped[str | None] = mapped_column(String(255), nullable=True)
    career: Mapped[str | None] = mapped_column(String(255), nullable=True)
    academic_status: Mapped[AcademicStatus] = mapped_column(
        SAEnum(AcademicStatus, name="academic_status_enum", values_callable=_enum_values),
        nullable=False,
        default=AcademicStatus.EN_CURSO,
    )

    person: Mapped["Person"] = relationship(back_populates="education_records")

    def __repr__(self) -> str:
        return f"<EducationRecord person_id={self.person_id}>"
