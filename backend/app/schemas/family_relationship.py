"""
Schemas Pydantic para FamilyRelationship.
"""

import uuid

from pydantic import BaseModel, ConfigDict, model_validator

from app.models.enums import FamilyRelationType


class FamilyRelationshipBase(BaseModel):
    relationship_type: FamilyRelationType
    related_person_id: uuid.UUID | None = None
    related_person_name: str | None = None

    @model_validator(mode="after")
    def validar_referencia_familiar(self) -> "FamilyRelationshipBase":
        if not self.related_person_id and not self.related_person_name:
            raise ValueError(
                "Debes indicar related_person_id (persona ya registrada) "
                "o related_person_name (nombre del familiar aún no registrado)."
            )
        return self


class FamilyRelationshipCreate(FamilyRelationshipBase):
    pass


class FamilyRelationshipRead(FamilyRelationshipBase):
    id: uuid.UUID
    person_id: uuid.UUID
    related_person_full_name: str | None = None
    related_person_dni: str | None = None

    model_config = ConfigDict(from_attributes=True)

    @model_validator(mode="before")
    @classmethod
    def enriquecer_desde_orm(cls, data):
        """Si viene de un objeto ORM con relación cargada, expone nombre/DNI del familiar vinculado."""
        related = getattr(data, "related_person", None)
        if related is not None:
            if isinstance(data, dict):
                return data
            return {
                "id": data.id,
                "person_id": data.person_id,
                "relationship_type": data.relationship_type,
                "related_person_id": data.related_person_id,
                "related_person_name": data.related_person_name,
                "related_person_full_name": related.full_name,
                "related_person_dni": related.dni,
            }
        return data
