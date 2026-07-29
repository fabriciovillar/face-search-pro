from pathlib import Path
from uuid import uuid4
from fastapi import UploadFile

UPLOAD_DIR = Path("uploads/signatures")


class SignatureService:

    @staticmethod
    async def save_signature(file: UploadFile) -> str:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

        extension = Path(file.filename).suffix
        filename = f"{uuid4()}{extension}"

        filepath = UPLOAD_DIR / filename

        with open(filepath, "wb") as buffer:
            buffer.write(await file.read())

        return str(filepath)