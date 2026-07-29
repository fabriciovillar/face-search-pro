"""
Router REST del módulo de Personas (Panel de Administración - Módulo 1).

Incluye:
- CRUD de personas (crear, ver, editar, eliminar, listar con búsqueda).
- Gestión de fotografías (subir varias, marcar principal, eliminar).
- Gestión de firma (subir, eliminar).
- CRUD de teléfonos.
- CRUD de educación.
- CRUD de relaciones familiares (con búsqueda de personas para vincular).

No incluye (a propósito, todavía): reconocimiento facial ni construcción
del árbol genealógico visual. Los datos ya quedan modelados para eso.
"""
from fastapi import UploadFile, File


import uuid

from app.services.face_search import FaceSearchService
from app.services.photo_service import generate_embedding
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.core.storage import delete_upload, save_upload
from app.models.education import EducationRecord
from app.models.family_relationship import FamilyRelationship
from app.models.person import Person
from app.models.person_photo import PersonPhoto
from app.models.phone import Phone
from app.schemas.education import EducationRecordCreate, EducationRecordRead, EducationRecordUpdate
from app.schemas.family_relationship import FamilyRelationshipCreate, FamilyRelationshipRead
from app.schemas.person import (
    PersonCreate,
    PersonListResponse,
    PersonRead,
    PersonSearchResult,
    PersonUpdate,
)
from app.schemas.phone import PhoneCreate, PhoneRead, PhoneUpdate
from app.schemas.photo import PersonPhotoRead

router = APIRouter(prefix="/persons", tags=["Personas"])


def _person_detail_query(db: Session):
    return db.query(Person).options(
        joinedload(Person.photos),
        joinedload(Person.phones),
        joinedload(Person.education_records),
        joinedload(Person.relationships_from).joinedload(FamilyRelationship.related_person),
    )


def _get_person_or_404(db: Session, person_id: uuid.UUID, with_relations: bool = False) -> Person:
    query = _person_detail_query(db) if with_relations else db.query(Person)
    person = query.filter(Person.id == person_id).first()
    if not person:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Persona no encontrada.")
    return person


def _check_unique_dni_email(db: Session, dni: str, email: str | None, exclude_id: uuid.UUID | None = None):
    query = db.query(Person).filter(Person.dni == dni)
    if exclude_id:
        query = query.filter(Person.id != exclude_id)
    if query.first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe una persona con ese DNI.")

    if email:
        query = db.query(Person).filter(Person.email == email)
        if exclude_id:
            query = query.filter(Person.id != exclude_id)
        if query.first():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Ya existe una persona con ese correo electrónico."
            )


# ---------------------------------------------------------------------------
# CRUD de personas
# ---------------------------------------------------------------------------

@router.get("", response_model=PersonListResponse)
def list_persons(
    search: str | None = Query(None, description="Busca por nombre completo o DNI"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Person).options(joinedload(Person.photos))
    if search:
        like = f"%{search}%"

        query = (
            query
            .outerjoin(Person.phones)
            .outerjoin(Person.education_records)
            .filter(
                or_(
                    Person.full_name.ilike(like),
                    Person.dni.ilike(like),
                    Person.email.ilike(like),
                    Person.birth_place.ilike(like),
                    Person.residence_place.ilike(like),

                    Phone.number.ilike(like),

                    EducationRecord.school.ilike(like),
                    EducationRecord.institute.ilike(like),
                    EducationRecord.university.ilike(like),
                    EducationRecord.career.ilike(like),
                )
            )
            .distinct()
        )

    total = query.count()
    items = query.order_by(Person.full_name).offset(skip).limit(limit).all()

    return PersonListResponse(items=items, total=total, skip=skip, limit=limit)


@router.get("/search-lookup", response_model=list[PersonSearchResult])
def search_persons_lookup(
    query: str = Query(..., min_length=1),
    exclude_id: uuid.UUID | None = Query(None),
    db: Session = Depends(get_db),
):
    """Búsqueda ligera de personas, usada para vincular relaciones familiares existentes."""
    like = f"%{query}%"
    q = db.query(Person).filter(or_(Person.full_name.ilike(like), Person.dni.ilike(like)))
    if exclude_id:
        q = q.filter(Person.id != exclude_id)
    return q.order_by(Person.full_name).limit(10).all()


@router.post("", response_model=PersonRead, status_code=status.HTTP_201_CREATED)
def create_person(payload: PersonCreate, db: Session = Depends(get_db)):
    _check_unique_dni_email(db, payload.dni, payload.email)

    person = Person(**payload.model_dump())
    db.add(person)
    db.commit()
    db.refresh(person)
    return _get_person_or_404(db, person.id, with_relations=True)


@router.get("/{person_id}", response_model=PersonRead)
def get_person(person_id: uuid.UUID, db: Session = Depends(get_db)):
    return _get_person_or_404(db, person_id, with_relations=True)


@router.put("/{person_id}", response_model=PersonRead)
def update_person(person_id: uuid.UUID, payload: PersonUpdate, db: Session = Depends(get_db)):
    person = _get_person_or_404(db, person_id)

    update_data = payload.model_dump(exclude_unset=True)
    new_dni = update_data.get("dni", person.dni)
    new_email = update_data.get("email", person.email)
    _check_unique_dni_email(db, new_dni, new_email, exclude_id=person_id)

    for field, value in update_data.items():
        setattr(person, field, value)

    db.commit()
    return _get_person_or_404(db, person_id, with_relations=True)


@router.delete("/{person_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_person(person_id: uuid.UUID, db: Session = Depends(get_db)):
    person = _get_person_or_404(db, person_id, with_relations=True)

    for photo in person.photos:
        delete_upload(photo.file_path)
    delete_upload(person.signature_path)

    db.delete(person)
    db.commit()


# ---------------------------------------------------------------------------
# Fotografías
# ---------------------------------------------------------------------------

@router.post("/{person_id}/photos", response_model=list[PersonPhotoRead], status_code=status.HTTP_201_CREATED)
def upload_photos(person_id: uuid.UUID, files: list[UploadFile] = File(...), db: Session = Depends(get_db)):
    person = _get_person_or_404(db, person_id, with_relations=True)

    has_primary_already = any(photo.is_primary for photo in person.photos)
    created: list[PersonPhoto] = []

    for index, file in enumerate(files):
        try:
            relative_path = save_upload(file, f"persons/{person_id}/photos")
        except ValueError as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

        photo = PersonPhoto(
            person_id=person_id,
            file_path=relative_path,
            is_primary=(not has_primary_already and index == 0),
        )
        db.add(photo)
        created.append(photo)

    db.commit()

    for photo in created:
        db.refresh(photo)
        generate_embedding(db, photo)

    return created


@router.patch("/{person_id}/photos/{photo_id}/primary", response_model=PersonPhotoRead)
def set_primary_photo(person_id: uuid.UUID, photo_id: uuid.UUID, db: Session = Depends(get_db)):
    person = _get_person_or_404(db, person_id, with_relations=True)
    target = next((p for p in person.photos if p.id == photo_id), None)
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fotografía no encontrada.")

    for photo in person.photos:
        photo.is_primary = photo.id == photo_id

    db.commit()
    db.refresh(target)
    return target


@router.delete("/{person_id}/photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_photo(person_id: uuid.UUID, photo_id: uuid.UUID, db: Session = Depends(get_db)):
    person = _get_person_or_404(db, person_id, with_relations=True)
    target = next((p for p in person.photos if p.id == photo_id), None)
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fotografía no encontrada.")

    was_primary = target.is_primary
    delete_upload(target.file_path)
    db.delete(target)
    db.flush()

    if was_primary:
        remaining = db.query(PersonPhoto).filter(PersonPhoto.person_id == person_id).order_by(
            PersonPhoto.uploaded_at
        ).first()
        if remaining:
            remaining.is_primary = True

    db.commit()


# ---------------------------------------------------------------------------
# Firma
# ---------------------------------------------------------------------------

@router.post("/{person_id}/signature", response_model=PersonRead)
def upload_signature(person_id: uuid.UUID, file: UploadFile = File(...), db: Session = Depends(get_db)):
    person = _get_person_or_404(db, person_id)

    try:
        relative_path = save_upload(file, f"persons/{person_id}/signature")
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    delete_upload(person.signature_path)
    person.signature_path = relative_path
    db.commit()
    return _get_person_or_404(db, person_id, with_relations=True)


@router.delete("/{person_id}/signature", response_model=PersonRead)
def delete_signature(person_id: uuid.UUID, db: Session = Depends(get_db)):
    person = _get_person_or_404(db, person_id)
    delete_upload(person.signature_path)
    person.signature_path = None
    db.commit()
    return _get_person_or_404(db, person_id, with_relations=True)


# ---------------------------------------------------------------------------
# Teléfonos
# ---------------------------------------------------------------------------

@router.post("/{person_id}/phones", response_model=PhoneRead, status_code=status.HTTP_201_CREATED)
def create_phone(person_id: uuid.UUID, payload: PhoneCreate, db: Session = Depends(get_db)):
    _get_person_or_404(db, person_id)
    phone = Phone(person_id=person_id, **payload.model_dump())
    db.add(phone)
    db.commit()
    db.refresh(phone)
    return phone


@router.put("/{person_id}/phones/{phone_id}", response_model=PhoneRead)
def update_phone(person_id: uuid.UUID, phone_id: uuid.UUID, payload: PhoneUpdate, db: Session = Depends(get_db)):
    phone = db.query(Phone).filter(Phone.id == phone_id, Phone.person_id == person_id).first()
    if not phone:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teléfono no encontrado.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(phone, field, value)

    if phone.ended_at and phone.ended_at < phone.registered_at:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La fecha de finalización no puede ser anterior a la fecha de registro.",
        )

    db.commit()
    db.refresh(phone)
    return phone


@router.delete("/{person_id}/phones/{phone_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_phone(person_id: uuid.UUID, phone_id: uuid.UUID, db: Session = Depends(get_db)):
    phone = db.query(Phone).filter(Phone.id == phone_id, Phone.person_id == person_id).first()
    if not phone:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teléfono no encontrado.")
    db.delete(phone)
    db.commit()


# ---------------------------------------------------------------------------
# Educación
# ---------------------------------------------------------------------------

@router.post("/{person_id}/education", response_model=EducationRecordRead, status_code=status.HTTP_201_CREATED)
def create_education_record(person_id: uuid.UUID, payload: EducationRecordCreate, db: Session = Depends(get_db)):
    _get_person_or_404(db, person_id)
    record = EducationRecord(person_id=person_id, **payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.put("/{person_id}/education/{record_id}", response_model=EducationRecordRead)
def update_education_record(
    person_id: uuid.UUID, record_id: uuid.UUID, payload: EducationRecordUpdate, db: Session = Depends(get_db)
):
    record = db.query(EducationRecord).filter(
        EducationRecord.id == record_id, EducationRecord.person_id == person_id
    ).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Registro educativo no encontrado.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(record, field, value)

    db.commit()
    db.refresh(record)
    return record


@router.delete("/{person_id}/education/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_education_record(person_id: uuid.UUID, record_id: uuid.UUID, db: Session = Depends(get_db)):
    record = db.query(EducationRecord).filter(
        EducationRecord.id == record_id, EducationRecord.person_id == person_id
    ).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Registro educativo no encontrado.")
    db.delete(record)
    db.commit()


# ---------------------------------------------------------------------------
# Relaciones familiares
# ---------------------------------------------------------------------------

@router.post(
    "/{person_id}/relationships", response_model=FamilyRelationshipRead, status_code=status.HTTP_201_CREATED
)
def create_family_relationship(
    person_id: uuid.UUID, payload: FamilyRelationshipCreate, db: Session = Depends(get_db)
):
    _get_person_or_404(db, person_id)

    if payload.related_person_id:
        if payload.related_person_id == person_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Una persona no puede ser familiar de sí misma."
            )
        related_exists = db.query(Person).filter(Person.id == payload.related_person_id).first()
        if not related_exists:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="La persona relacionada no existe."
            )

    relationship_record = FamilyRelationship(person_id=person_id, **payload.model_dump())
    db.add(relationship_record)
    db.commit()
    db.refresh(relationship_record)

    return db.query(FamilyRelationship).options(
        joinedload(FamilyRelationship.related_person)
    ).filter(FamilyRelationship.id == relationship_record.id).first()


@router.delete("/{person_id}/relationships/{relationship_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_family_relationship(person_id: uuid.UUID, relationship_id: uuid.UUID, db: Session = Depends(get_db)):
    record = db.query(FamilyRelationship).filter(
        FamilyRelationship.id == relationship_id, FamilyRelationship.person_id == person_id
    ).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Relación familiar no encontrada.")
    db.delete(record)
    db.commit()

@router.post("/search/face")
def search_face(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    try:
        relative_path = save_upload(file, "temp/search")
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    result = FaceSearchService.search(db, relative_path)

    if result is None:
        return {
            "found": False,
            "message": "No se encontró ninguna coincidencia.",
        }

    person = result["person"]

    return {
        "found": True,
        "similarity": round(result["similarity"] * 100, 2),
        "person": {
            "id": str(person.id),
            "full_name": person.full_name,
            "dni": person.dni,
            "email": person.email,
        },
    }