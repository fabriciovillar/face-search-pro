"""
Enumeraciones usadas por el módulo de Personas.
Se comparten entre los modelos ORM (SQLAlchemy) y los schemas (Pydantic).
"""

from enum import Enum


class Gender(str, Enum):
    MASCULINO = "masculino"
    FEMENINO = "femenino"
    OTRO = "otro"


class MaritalStatus(str, Enum):
    SOLTERO = "soltero"
    CASADO = "casado"
    DIVORCIADO = "divorciado"
    VIUDO = "viudo"
    UNION_LIBRE = "union_libre"


class PhoneType(str, Enum):
    PERSONAL = "personal"
    TRABAJO = "trabajo"
    CASA = "casa"
    OTRO = "otro"


class PhoneStatus(str, Enum):
    ACTUAL = "actual"
    HISTORICO = "historico"


class AcademicStatus(str, Enum):
    EN_CURSO = "en_curso"
    EGRESADO = "egresado"
    TITULADO = "titulado"
    ABANDONADO = "abandonado"
    NO_APLICA = "no_aplica"


class FamilyRelationType(str, Enum):
    PADRE = "padre"
    MADRE = "madre"
    HERMANO = "hermano"
    HERMANA = "hermana"
    ABUELO = "abuelo"
    ABUELA = "abuela"
    HIJO = "hijo"
    HIJA = "hija"
    TIO = "tio"
    TIA = "tia"
    PRIMO = "primo"
    PRIMA = "prima"
