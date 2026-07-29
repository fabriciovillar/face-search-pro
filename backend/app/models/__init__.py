"""
Este archivo importa todos los modelos ORM para que:

1. Queden registrados en el registro declarativo compartido (Base.metadata),
   lo cual permite que SQLAlchemy resuelva correctamente las relaciones
   definidas mediante forward-references (strings).
2. Alembic pueda detectarlos automáticamente al generar migraciones
   (autogenerate).
"""

from app.models.user import User
from app.models.person import Person
from app.models.person_photo import PersonPhoto
from app.models.phone import Phone
from app.models.education import EducationRecord
from app.models.family_relationship import FamilyRelationship
from app.models.face_embedding import FaceEmbedding

__all__ = [
    "User",
    "Person",
    "PersonPhoto",
    "Phone",
    "EducationRecord",
    "FamilyRelationship",
    "FaceEmbedding",
]