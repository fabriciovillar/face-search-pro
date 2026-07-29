"""
Schemas Pydantic para Person (persona registrada).
"""

import uuid
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, EmailStr, field_validator

from app.models.enums import Gender, MaritalStatus
from app.schemas.education import EducationRecordRead
from app.schemas.family_relationship import FamilyRelationshipRead
from app.schemas.phone import PhoneRead
from app.schemas.photo import PersonPhotoRead


class PersonBase(BaseModel):
    full_name: str
    dni: str
    birth_date: date
    gender: Gender
    marital_status: MaritalStatus
    birth_place: str
    residence_place: str
    email: EmailStr | None = None

    @field_validator("full_name", "dni", "birth_place", "residence_place")
    @classmethod
    def no_vacio(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("Este campo no puede estar vacío.")
        return value.strip()

    @field_validator("birth_date")
    @classmethod
    def fecha_nacimiento_valida(cls, value: date) -> date:
        if value > date.today():
            raise ValueError("La fecha de nacimiento no puede ser en el futuro.")
        return value


class PersonCreate(PersonBase):
    pass


class PersonUpdate(BaseModel):
    full_name: str | None = None
    dni: str | None = None
    birth_date: date | None = None
    gender: Gender | None = None
    marital_status: MaritalStatus | None = None
    birth_place: str | None = None
    residence_place: str | None = None
    email: EmailStr | None = None


class PersonRead(PersonBase):
    id: uuid.UUID
    age: int
    signature_path: str | None = None
    created_at: datetime
    updated_at: datetime
    photos: list[PersonPhotoRead] = []
    phones: list[PhoneRead] = []
    education_records: list[EducationRecordRead] = []
    relationships: list[FamilyRelationshipRead] = []

    model_config = ConfigDict(from_attributes=True)


class PersonListItem(BaseModel):
    id: uuid.UUID
    full_name: str
    dni: str
    age: int
    gender: Gender
    residence_place: str
    primary_photo_path: str | None = None

    model_config = ConfigDict(from_attributes=True)


class PersonListResponse(BaseModel):
    items: list[PersonListItem]
    total: int
    skip: int
    limit: int


class PersonSearchResult(BaseModel):
    """Resultado ligero usado para el autocompletado de relaciones familiares."""

    id: uuid.UUID
    full_name: str
    dni: str

    model_config = ConfigDict(from_attributes=True)
