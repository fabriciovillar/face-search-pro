from sqlalchemy.orm import Session

from app.models.face_embedding import FaceEmbedding
from app.models.person_photo import PersonPhoto
from app.services.face_engine import face_engine


def generate_embedding(db: Session, photo: PersonPhoto):
    print(">>> Generando embedding para:", photo.file_path)

    embedding = face_engine.extract_embedding(photo.file_path)

    if embedding is None:
        print(">>> NO SE DETECTÓ NINGÚN ROSTRO")
        return

    print(">>> Rostro detectado")
    print("Primeros 10 valores del embedding:")
    print(embedding[:10])

    old = (
        db.query(FaceEmbedding)
        .filter(FaceEmbedding.photo_id == photo.id)
        .first()
    )

    if old:
        old.embedding = embedding.tobytes()
    else:
        db.add(
            FaceEmbedding(
                photo_id=photo.id,
                embedding=embedding.tobytes(),
            )
        )

    db.commit()

    print("Embedding primeros 10 valores:")
    print(embedding[:10])
    print(">>> Embedding guardado")