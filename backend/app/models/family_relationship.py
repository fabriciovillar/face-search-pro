"""
Modelo: FamilyRelationship (relaciones familiares de una persona).

Cada registro indica que "person" tiene un familiar de tipo
"relationship_type". El familiar puede ser:
  - Una persona ya registrada en el sistema (related_person_id), o
  - Solo un nombre libre si todavía no está registrada (related_person_name).

Esto deja los datos preparados para el futuro módulo de árbol genealógico
visual, sin implementar todavía esa visualización.
"""

import uuid

from sqlalchemy import Enum as SAEnum, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.enums import FamilyRelationType


def _enum_values(enum_cls):
    return [e.value for e in enum_cls]


class FamilyRelationship(Base):
    __tablename__ = "family_relationships"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    person_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("persons.id", ondelete="CASCADE"), nullable=False
    )
    related_person_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("persons.id", ondelete="SET NULL"), nullable=True
    )
    related_person_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    relationship_type: Mapped[FamilyRelationType] = mapped_column(
        SAEnum(FamilyRelationType, name="family_relation_type_enum", values_callable=_enum_values),
        nullable=False,
    )

    person: Mapped["Person"] = relationship(
        back_populates="relationships_from", foreign_keys=[person_id]
    )
    related_person: Mapped["Person | None"] = relationship(foreign_keys=[related_person_id])

    def __repr__(self) -> str:
        return f"<FamilyRelationship {self.relationship_type} of {self.person_id}>"
