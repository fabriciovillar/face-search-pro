"""
Modelo: Phone (números de teléfono asociados a una persona).

Una persona puede tener múltiples números, cada uno con su operador,
tipo, fecha de registro/finalización y estado (actual o histórico).
"""

import uuid
from datetime import date

from sqlalchemy import Date, Enum as SAEnum, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.enums import PhoneStatus, PhoneType


def _enum_values(enum_cls):
    return [e.value for e in enum_cls]


class Phone(Base):
    __tablename__ = "phones"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    person_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("persons.id", ondelete="CASCADE"), nullable=False
    )
    number: Mapped[str] = mapped_column(String(30), nullable=False)
    operator: Mapped[str | None] = mapped_column(String(100), nullable=True)
    phone_type: Mapped[PhoneType] = mapped_column(
        SAEnum(PhoneType, name="phone_type_enum", values_callable=_enum_values),
        nullable=False,
        default=PhoneType.PERSONAL,
    )
    registered_at: Mapped[date] = mapped_column(Date, nullable=False)
    ended_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    status: Mapped[PhoneStatus] = mapped_column(
        SAEnum(PhoneStatus, name="phone_status_enum", values_callable=_enum_values),
        nullable=False,
        default=PhoneStatus.ACTUAL,
    )

    person: Mapped["Person"] = relationship(back_populates="phones")

    def __repr__(self) -> str:
        return f"<Phone {self.number} ({self.status})>"
