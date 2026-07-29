"""
Router principal de la API v1.

Aquí se agregan (incluyen) todos los sub-routers de la aplicación.
Los módulos de negocio (reconocimiento facial, búsqueda por celular,
árbol genealógico) se incluirán aquí en fases posteriores del desarrollo.
"""

from fastapi import APIRouter

from app.routers import health, persons

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(persons.router)

# --------------------------------------------------------------------
# Módulos futuros (placeholders - NO implementados todavía):
#
# from app.routers import faces
# api_router.include_router(faces.router)
#
# from app.routers import phone_search
# api_router.include_router(phone_search.router)
#
# from app.routers import family_tree  # visualización de árbol genealógico
# api_router.include_router(family_tree.router)
# --------------------------------------------------------------------
