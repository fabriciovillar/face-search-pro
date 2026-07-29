"""
Face Search Pro - Backend API
Punto de entrada principal de la aplicación FastAPI.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.storage import UPLOAD_DIR
from app.routers.api import api_router

app = FastAPI(
    title=settings.APP_NAME,
    description="API backend para Face Search Pro.",
    version="0.1.0",
    debug=settings.DEBUG,
)

# Configuración de CORS para permitir conexión con el frontend (Next.js)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_PREFIX)

# Sirve las fotografías y firmas subidas (ej: /uploads/persons/<id>/photos/<archivo>.jpg)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


@app.get("/", tags=["Root"])
def root() -> dict:
    return {
        "project": "Face Search Pro",
        "status": "API corriendo correctamente",
        "docs": "/docs",
    }
