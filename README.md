# Face Search Pro

Proyecto profesional y escalable compuesto por:

- **Frontend**: Next.js 15 + React 19 + TypeScript + Tailwind CSS + shadcn/ui + Framer Motion
- **Backend**: Python 3.12 + FastAPI + SQLAlchemy
- **Base de datos**: PostgreSQL

> ⚠️ **Estado actual del proyecto**: esta es únicamente la **estructura base**
> (scaffolding). Las funcionalidades de reconocimiento facial, búsqueda por
> número de celular y árbol genealógico **todavía no están implementadas**.
> Ver `docs/roadmap.md` para el plan de desarrollo por fases.

## Estructura del proyecto

```
face-search-pro/
├── frontend/        # Next.js 15 + React 19 + TS + Tailwind + shadcn/ui
├── backend/         # FastAPI + SQLAlchemy + Alembic
├── database/        # Scripts de inicialización de PostgreSQL
├── docs/            # Documentación (arquitectura, roadmap)
├── docker-compose.yml
└── .env.example
```

---

## Requisitos previos

Necesitas tener instalado:

- **Node.js 20+** y **npm**
- **Python 3.12+**
- **PostgreSQL 16** (local) **o** **Docker + Docker Compose** (recomendado)
- **Git**

Puedes ejecutar el proyecto de dos formas: con **Docker Compose** (más simple,
recomendado) o de forma **manual** (frontend, backend y base de datos por
separado).

---

## Opción A: Ejecutar todo con Docker Compose (recomendado)

1. Clona/descarga el proyecto y entra en la carpeta raíz:

   ```bash
   cd face-search-pro
   ```

2. Copia el archivo de variables de entorno raíz:

   ```bash
   cp .env.example .env
   ```

3. Copia también las variables de entorno del backend y del frontend:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

   Ajusta los valores si lo necesitas (usuario, contraseña, nombre de la base
   de datos, URLs, etc.).

4. Levanta todos los servicios (frontend, backend y PostgreSQL):

   ```bash
   docker compose up --build
   ```

5. Accede a:

   - **Frontend**: http://localhost:3000
   - **Backend (docs Swagger)**: http://localhost:8000/docs
   - **PostgreSQL**: `localhost:5432`

6. Para detener todo:

   ```bash
   docker compose down
   ```

---

## Opción B: Ejecutar manualmente (sin Docker)

### 1. Base de datos PostgreSQL

Instala PostgreSQL localmente y crea la base de datos:

```sql
CREATE USER facesearch_user WITH PASSWORD 'facesearch_password';
CREATE DATABASE facesearch_db OWNER facesearch_user;
```

O bien, si prefieres usar Docker únicamente para la base de datos:

```bash
docker compose up -d db
```

### 2. Backend (FastAPI)

```bash
cd backend

# Crear entorno virtual
python3.12 -m venv venv
source venv/bin/activate        # En Windows: venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Edita .env con tus credenciales de PostgreSQL

# Ejecutar migraciones (cuando existan modelos que migrar)
alembic revision --autogenerate -m "initial"
alembic upgrade head

# Levantar el servidor de desarrollo
uvicorn app.main:app --reload
```

El backend quedará disponible en: http://localhost:8000
Documentación interactiva (Swagger): http://localhost:8000/docs

### 3. Frontend (Next.js)

En otra terminal:

```bash
cd frontend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Levantar el servidor de desarrollo
npm run dev
```

El frontend quedará disponible en: http://localhost:3000

---

## Verificar que todo funciona

1. Abre http://localhost:8000/api/v1/health → debe responder `{"status": "ok", ...}`
2. Abre http://localhost:8000/api/v1/health/db → debe responder `{"status": "db-ok", ...}` (confirma conexión a PostgreSQL)
3. Abre http://localhost:3000 → debe mostrar la página de bienvenida de Face Search Pro

---

## Variables de entorno

### Raíz (`.env`)

Usadas por `docker-compose.yml` para crear el contenedor de PostgreSQL:

| Variable            | Descripción                     |
|---------------------|----------------------------------|
| `POSTGRES_USER`     | Usuario de PostgreSQL           |
| `POSTGRES_PASSWORD` | Contraseña de PostgreSQL        |
| `POSTGRES_DB`       | Nombre de la base de datos       |

### Backend (`backend/.env`)

Ver `backend/.env.example` para el listado completo (conexión a base de
datos, CORS, claves de seguridad, etc.).

### Frontend (`frontend/.env`)

| Variable               | Descripción                          |
|-------------------------|--------------------------------------|
| `NEXT_PUBLIC_API_URL`   | URL base del backend (FastAPI)       |

---

## Comandos útiles

### Backend

```bash
# Crear una nueva migración tras modificar modelos
alembic revision --autogenerate -m "descripcion"

# Aplicar migraciones pendientes
alembic upgrade head

# Formatear código
black app/

# Linter
ruff check app/
```

### Frontend

```bash
# Agregar un nuevo componente de shadcn/ui
npx shadcn@latest add <componente>

# Chequeo de tipos
npm run type-check

# Build de producción
npm run build
```

---

## Documentación adicional

- [`docs/architecture.md`](./docs/architecture.md): arquitectura detallada del sistema.
- [`docs/roadmap.md`](./docs/roadmap.md): plan de desarrollo por fases.
- [`database/README.md`](./database/README.md): detalles de la base de datos.

---

## Módulos implementados

### Módulo 1 - Panel de Administración de Personas ✅

Permite registrar, ver, editar y eliminar personas, con:

- Datos básicos (nombre, DNI, fecha de nacimiento, edad calculada automáticamente,
  género, estado civil, lugar de nacimiento/residencia, correo).
- Fotografías múltiples con selección de foto principal.
- Firma (subir/reemplazar/eliminar).
- Teléfonos (operador, tipo, fechas de registro/finalización, estado).
- Educación (colegio, instituto, universidad, carrera, estado académico).
- Relaciones familiares (vinculadas a personas ya registradas o con nombre libre),
  dejando los datos preparados para el futuro módulo de árbol genealógico visual.

Accede desde http://localhost:3000/admin/persons

Antes de usarlo, recuerda aplicar las migraciones (ver sección "Backend" más abajo):

```bash
cd backend
alembic upgrade head
```

---

## Próximos pasos (no implementados aún)

- 🔲 Reconocimiento facial
- 🔲 Búsqueda por número de celular
- 🔲 Árbol genealógico (visualización)
- 🔲 Autenticación del panel de administración

Estas funcionalidades se desarrollarán en fases posteriores, siguiendo el
plan descrito en `docs/roadmap.md`.
