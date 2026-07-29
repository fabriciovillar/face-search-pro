# Roadmap - Face Search Pro

## Fase 0 - Estructura del proyecto (actual)

- [x] Estructura de carpetas `/frontend`, `/backend`, `/database`, `/docs`.
- [x] Frontend configurado y listo para ejecutar (Next.js 15 + React 19 + TS + Tailwind + shadcn/ui + Framer Motion).
- [x] Backend configurado y listo para ejecutar (FastAPI + SQLAlchemy).
- [x] Conexión a PostgreSQL vía variables de entorno.
- [x] Docker Compose para orquestar los 3 servicios.
- [x] Documentación inicial (README, arquitectura).

## Fase 1 - Panel de Administración de Personas (Módulo 1) ✅ completado

- [x] Modelos SQLAlchemy: Person, PersonPhoto, Phone, EducationRecord, FamilyRelationship.
- [x] Migración Alembic inicial (crea todas las tablas y enums).
- [x] API REST completa (CRUD de personas, fotos, firma, teléfonos, educación, relaciones familiares).
- [x] Panel de administración en Next.js: listado con búsqueda, registro, edición y eliminación.
- [x] Subida de múltiples fotografías con selección de foto principal.
- [x] Subida de firma.
- [x] Gestión de teléfonos (operador, tipo, fechas, estado actual/histórico).
- [x] Gestión de educación (colegio, instituto, universidad, carrera, estado académico).
- [x] Relaciones familiares (vinculadas a personas ya registradas o con nombre libre),
      dejando los datos preparados para el futuro árbol genealógico visual.
- [x] Validaciones de formularios (frontend con zod + react-hook-form, backend con Pydantic).

## Fase 1.1 - Autenticación (pendiente)

- [ ] Endpoints de registro/login para el panel de administración.
- [ ] Manejo de tokens (JWT) y protección de rutas del panel.
- [ ] Roles y permisos.

## Fase 2 - Reconocimiento facial

- [ ] Servicio de detección y extracción de embeddings faciales.
- [ ] Endpoint de carga de imágenes.
- [ ] Endpoint de búsqueda por similitud facial.
- [ ] Almacenamiento de embeddings (pgvector u otra estrategia).

## Fase 3 - Búsqueda por número de celular

- [ ] Integración con proveedor(es) de datos.
- [ ] Endpoint de búsqueda por celular.
- [ ] Normalización y validación de números telefónicos.

## Fase 4 - Árbol genealógico

- [ ] Modelado de relaciones familiares (personas, vínculos).
- [ ] Endpoints para construir y consultar árboles genealógicos.
- [ ] Visualización interactiva en el frontend.

## Fase 5 - Endurecimiento para producción

- [ ] Tests automatizados (backend y frontend).
- [ ] CI/CD.
- [ ] Observabilidad (logs, métricas).
- [ ] Seguridad y cumplimiento normativo.
