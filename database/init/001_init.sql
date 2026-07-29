-- ==========================================================
-- Face Search Pro - Script de inicialización de base de datos
-- ==========================================================
-- Este script se ejecuta automáticamente la primera vez que se
-- levanta el contenedor de PostgreSQL (ver docker-compose.yml).
--
-- Las tablas del dominio (usuarios, rostros, búsquedas, árbol
-- genealógico, etc.) se crearán mediante migraciones de Alembic
-- (ver /backend/alembic), no directamente en este script.

-- Extensión recomendada para IDs tipo UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Extensión recomendada para búsquedas de similitud/texto (uso futuro)
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
