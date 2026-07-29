"""
Utilidades para guardar y eliminar archivos subidos (fotografías, firmas).

Los archivos se guardan en el sistema de archivos local, dentro de
`backend/uploads/`, y se sirven públicamente vía FastAPI StaticFiles
montado en `/uploads` (ver app/main.py).
"""

import shutil
import uuid
from pathlib import Path

from fastapi import UploadFile

BACKEND_ROOT = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BACKEND_ROOT / "uploads"

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def validate_image(file: UploadFile) -> None:
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValueError(
            f"Formato de imagen no permitido: '{ext}'. "
            f"Formatos aceptados: {', '.join(sorted(ALLOWED_IMAGE_EXTENSIONS))}."
        )


def save_upload(file: UploadFile, subfolder: str) -> str:
    """
    Guarda un archivo subido dentro de uploads/<subfolder>/ con un nombre
    único, y devuelve la ruta relativa pública (para servir vía /uploads/...).
    """
    validate_image(file)

    target_dir = UPLOAD_DIR / subfolder
    target_dir.mkdir(parents=True, exist_ok=True)

    ext = Path(file.filename or "").suffix.lower()
    filename = f"{uuid.uuid4()}{ext}"
    destination = target_dir / filename

    with destination.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return f"/uploads/{subfolder}/{filename}"


def delete_upload(relative_path: str | None) -> None:
    """Elimina un archivo previamente guardado, dado su path relativo público (ej. '/uploads/...')."""
    if not relative_path:
        return
    file_path = BACKEND_ROOT / relative_path.lstrip("/")
    if file_path.exists() and file_path.is_file():
        file_path.unlink()
