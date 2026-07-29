"""
Schemas Pydantic para Phone (teléfonos de una persona).
"""

import uuid
from datetime import date

from pydantic import BaseModel, ConfigDict, model_validator

from app.models.enums import PhoneStatus, PhoneType


class PhoneBase(BaseModel):
    number: str
    operator: str | None = None
    phone_type: PhoneType = PhoneType.PERSONAL
    registered_at: date
    ended_at: date | None = None
    status: PhoneStatus = PhoneStatus.ACTUAL

    @model_validator(mode="after")
    def validar_fechas(self) -> "PhoneBase":
        if self.ended_at and self.ended_at < self.registered_at:
            raise ValueError(
                "La fecha de finalización no puede ser anterior a la fecha de registro."
            )
        return self


class PhoneCreate(PhoneBase):
    pass


class PhoneUpdate(BaseModel):
    number: str | None = None
    operator: str | None = None
    phone_type: PhoneType | None = None
    registered_at: date | None = None
    ended_at: date | None = None
    status: PhoneStatus | None = None


class PhoneRead(PhoneBase):
    id: uuid.UUID
    person_id: uuid.UUID

    model_config = ConfigDict(from_attributes=True)
