# Base de datos - Face Search Pro

Este proyecto usa **PostgreSQL** como base de datos principal.

## Contenido

- `init/001_init.sql`: script de inicialización que se ejecuta automáticamente
  al crear el contenedor de PostgreSQL por primera vez (habilita extensiones
  necesarias como `uuid-ossp` y `pg_trgm`).

## Migraciones

Las tablas del dominio (usuarios, rostros, resultados de búsqueda, árbol
genealógico, etc.) **no se crean en este script**. Se gestionan mediante
**Alembic**, ubicado en `/backend/alembic`, para mantener un historial de
cambios versionado y reproducible.

## Levantar solo la base de datos

Desde la raíz del proyecto:

```bash
docker compose up -d db
```

Esto expone PostgreSQL en el puerto `5432` usando las credenciales definidas
en el archivo `.env` de la raíz (ver `docker-compose.yml`).
