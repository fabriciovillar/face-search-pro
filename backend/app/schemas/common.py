"""
Schemas Pydantic comunes/compartidos entre módulos.
"""

from pydantic import BaseModel


class HealthCheckResponse(BaseModel):
    status: str
    environment: str
    version: str = "0.1.0"


class Message(BaseModel):
    detail: str
