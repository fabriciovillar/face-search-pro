"""
Modelo principal: Person (persona registrada en el sistema).

Contiene los datos básicos de identificación. Las fotografías, teléfonos,
educación y relaciones familiares se modelan en tablas relacionadas
(ver person_photo.py, phone.py, education.py, family_relationship.py).
"""

import uuid
from datetime import date

from sqlalchemy import Date, Enum as SAEnum, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin
from app.models.enums import Gender, MaritalStatus


def _enum_values(enum_cls):
    return [e.value for e in enum_cls]


class Person(Base, TimestampMixin):
    __tablename__ = "persons"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # Datos básicos
    full_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    dni: Mapped[str] = mapped_column(String(20), unique=True, index=True, nullable=False)
    birth_date: Mapped[date] = mapped_column(Date, nullable=False)
    gender: Mapped[Gender] = mapped_column(
        SAEnum(Gender, name="gender_enum", values_callable=_enum_values), nullable=False
    )
    marital_status: Mapped[MaritalStatus] = mapped_column(
        SAEnum(MaritalStatus, name="marital_status_enum", values_callable=_enum_values),
        nullable=False,
    )
    birth_place: Mapped[str] = mapped_column(String(255), nullable=False)
    residence_place: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True)

    # Firma (ruta al archivo de imagen)
    signature_path: Mapped[str | None] = mapped_column(String(500), nullable=True)

    # Relaciones
    photos: Mapped[list["PersonPhoto"]] = relationship(
        back_populates="person", cascade="all, delete-orphan", order_by="PersonPhoto.uploaded_at"
    )
    phones: Mapped[list["Phone"]] = relationship(
        back_populates="person", cascade="all, delete-orphan"
    )
    education_records: Mapped[list["EducationRecord"]] = relationship(
        back_populates="person", cascade="all, delete-orphan"
    )
    relationships_from: Mapped[list["FamilyRelationship"]] = relationship(
        back_populates="person",
        foreign_keys="FamilyRelationship.person_id",
        cascade="all, delete-orphan",
    )

    @property
    def age(self) -> int:
        """Calcula la edad actual a partir de la fecha de nacimiento."""
        today = date.today()
        years = today.year - self.birth_date.year
        if (today.month, today.day) < (self.birth_date.month, self.birth_date.day):
            years -= 1
        return years

    @property
    def relationships(self) -> list["FamilyRelationship"]:
        """Alias de lectura usado por el schema PersonRead."""
        return self.relationships_from

    @property
    def primary_photo_path(self) -> str | None:
        for photo in self.photos:
            if photo.is_primary:
                return photo.file_path
        return self.photos[0].file_path if self.photos else None

    def __repr__(self) -> str:
        return f"<Person {self.full_name} ({self.dni})>"


# Nota: las clases "PersonPhoto", "Phone", "EducationRecord" y "FamilyRelationship"
# se referencian arriba solo como strings (forward refs). SQLAlchemy las resuelve
# automáticamente a través del registro declarativo compartido (Base), siempre que
# todos los módulos de modelos se importen en app/models/__init__.py antes de usarse.
