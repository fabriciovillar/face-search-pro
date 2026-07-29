import os
from pathlib import Path

import cv2
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy.orm import Session

from app.models.face_embedding import FaceEmbedding
from app.models.person_photo import PersonPhoto
from app.services.face_engine import face_engine

# Umbral mínimo de similitud para considerar una coincidencia válida
SIMILARITY_THRESHOLD = 0.55


class FaceSearchService:

    @staticmethod
    def search(db: Session, image_path: str):

        base_dir = Path(__file__).resolve().parents[2]

        real_path = os.path.join(
            base_dir,
            image_path.lstrip("/").replace("/", os.sep),
        )

        embedding = face_engine.extract_embedding(real_path)
        print("Busqueda primeros 10 valores:")
        print(embedding[:10])

        if embedding is None:
            return None

        rows = db.query(FaceEmbedding).all()

        best_score = -1
        best_person = None

        for row in rows:
            db_embedding = np.frombuffer(
                row.embedding,
                dtype=np.float32,
            )

            score = cosine_similarity(
                embedding.reshape(1, -1),
                db_embedding.reshape(1, -1),
            )[0][0]

            photo = (
                db.query(PersonPhoto)
                .filter(PersonPhoto.id == row.photo_id)
                .first()
            )

            print("---------------------")
            print("Persona:", photo.person.full_name)
            print("Score:", repr(score))
            print("---------------------")

            if score > best_score:
                best_score = score

                if photo:
                    best_person = photo.person

        print("MEJOR SCORE:", repr(best_score))
        print("MEJOR PERSONA:", best_person)

        if best_person is None:
            return None

        # Si la similitud es menor al 55%, no hay coincidencia.
        if best_score < SIMILARITY_THRESHOLD:
           return None 
        
        return {
        "person": best_person,
        "similarity": float(best_score),
        }