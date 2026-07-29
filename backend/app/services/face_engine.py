from insightface.app import FaceAnalysis

from pathlib import Path
import os

import numpy as np
import cv2

class FaceEngine:
    def __init__(self):
        self.app = FaceAnalysis(
            name="buffalo_l",
            providers=["CPUExecutionProvider"],
        )

        self.app.prepare(ctx_id=0, det_size=(640, 640))

    def extract_embedding(self, image_path: str):

        base_dir = Path(__file__).resolve().parents[2]

        real_path = os.path.join(
            base_dir,
            image_path.lstrip("/").replace("/", os.sep)
        )

        print(">>> Ruta real:", real_path)

        image = cv2.imread(real_path)

        if image is None:
            print(">>> No se pudo abrir la imagen")
            return None
    
        print("Dimensiones:", image.shape)

        cv2.imwrite("debug.jpg", image)
        print("Imagen copiada a debug.jpg")

        if image is None:
            print(">>> No se pudo abrir la imagen")
            return None

        faces = self.app.get(image)

        if len(faces) == 0:
            print(">>> No se detectó ningún rostro")
            return None

        face = max(faces, key=lambda x: x.bbox[2] - x.bbox[0])

        embedding = np.asarray(face.embedding, dtype=np.float32)

        print(">>> Embedding generado")

        return embedding


face_engine = FaceEngine()

print("=" * 60)
print("FACE ENGINE INICIADO")
print("=" * 60)