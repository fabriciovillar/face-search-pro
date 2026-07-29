"""
Schemas Pydantic para EducationRecord (historial educativo).
"""

import uuid

from pydantic import BaseModel, ConfigDict

from app.models.enums import AcademicStatus


class EducationRecordBase(BaseModel):
    school: str | None = None
    institute: str | None = None
    university: str | None = None
    career: str | None = None
    academic_status: AcademicStatus = AcademicStatus.EN_CURSO


class EducationRecordCreate(EducationRecordBase):
    pass


class EducationRecordUpdate(BaseModel):
    school: str | None = None
    institute: str | None = None
    university: str | None = None
    career: str | None = None
    academic_status: AcademicStatus | None = None


class EducationRecordRead(EducationRecordBase):
    id: uuid.UUID
    person_id: uuid.UUID

    model_config = ConfigDict(from_attributes=True)
