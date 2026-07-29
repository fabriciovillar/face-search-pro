from uuid import UUID
from datetime import datetime

from pydantic import BaseModel


class PersonPhotoRead(BaseModel):
    id: UUID
    person_id: UUID
    file_path: str
    is_primary: bool
    uploaded_at: datetime

    class Config:
        from_attributes = True


# Compatibilidad con el código anterior
PhotoResponse = PersonPhotoRead