# Arquitectura - Face Search Pro

## Visión general

Face Search Pro sigue una arquitectura **desacoplada (frontend/backend separados)**,
comunicados por una API REST, con una base de datos relacional PostgreSQL.

```
┌─────────────────┐        HTTP/REST        ┌──────────────────┐        SQL        ┌──────────────┐
│   Frontend       │  ───────────────────▶  │    Backend       │  ─────────────▶  │  PostgreSQL   │
│  Next.js 15      │  ◀───────────────────  │   FastAPI        │  ◀─────────────  │              │
│  React 19 + TS   │        JSON             │  SQLAlchemy      │                   │              │
└─────────────────┘                         └──────────────────┘                   └──────────────┘
```

## Frontend (`/frontend`)

- **Next.js 15 (App Router)** + **React 19** + **TypeScript**.
- **Tailwind CSS** para estilos utilitarios.
- **shadcn/ui** para componentes accesibles y personalizables (basados en Radix UI).
- **Framer Motion** para animaciones e interacciones.
- Estructura:
  - `src/app`: rutas y layouts (App Router).
  - `src/components/ui`: componentes de shadcn/ui.
  - `src/lib`: utilidades y cliente API (`api.ts`).
  - `src/hooks`: hooks personalizados.
  - `src/types`: tipos e interfaces compartidas.

## Backend (`/backend`)

- **FastAPI** como framework de API.
- **SQLAlchemy 2.0** (estilo `Mapped`/`mapped_column`) como ORM.
- **Alembic** para migraciones versionadas de base de datos.
- **Pydantic Settings** para configuración vía variables de entorno.
- Estructura en capas:
  - `app/core`: configuración y conexión a base de datos.
  - `app/models`: modelos ORM (SQLAlchemy).
  - `app/schemas`: schemas Pydantic (entrada/salida de la API).
  - `app/routers`: endpoints agrupados por dominio.
  - `app/services`: lógica de negocio (desacoplada de los routers).
  - `app/utils`: utilidades compartidas.

## Base de datos (`/database`)

- **PostgreSQL 16**.
- Script de inicialización (`init/001_init.sql`) para extensiones necesarias.
- El esquema de tablas se gestiona con **migraciones de Alembic**, no con
  scripts SQL manuales, para mantener trazabilidad y reproducibilidad.

## Módulos de negocio futuros (no implementados aún)

La arquitectura ya deja "huecos" preparados (carpetas y comentarios TODO)
para los siguientes módulos, que se desarrollarán en fases posteriores:

1. **Reconocimiento facial** (`app/routers/faces.py`, `app/services/face_recognition_service.py`).
2. **Búsqueda por número de celular** (`app/routers/phone_search.py`).
3. **Árbol genealógico** (`app/routers/family_tree.py`, modelos de relaciones familiares).

## Despliegue

El proyecto incluye `docker-compose.yml` en la raíz para levantar los tres
servicios (frontend, backend, base de datos) de forma coordinada, tanto en
desarrollo local como en un entorno de staging/producción simplificado.
