# Virsato Monorepo (FastAPI + React)

Starter kit interno: monorepo con **backend FastAPI** y **frontend React/TypeScript**. En desarrollo corren como servicios separados; en producción el frontend se compila y FastAPI lo sirve como estáticos (**una sola imagen** `lean`).

## Arranque rápido

```bash
git clone <url-del-repo> && cd fullstack-mono
cp .env.example .env   # cambia change-me
make up                # db + init + backend + frontend
```

| URL | Qué |
|---|---|
| http://localhost:5173 | Vite (hot reload) |
| http://localhost:8000/api/docs | Swagger del API |
| http://localhost:8000/api/v1/health/ready | Readiness |

Páginas demo: **Inicio** (estática), **Items** (GET), **Mensajes** (GET + POST).

Apagar: `make down`. Borrar también volúmenes: `make clean` (borra datos de Postgres).

## Producción local (imagen lean)

```bash
make prod-up
# http://localhost:8000  → API + SPA
make prod-down
```

## Comandos Make

| Comando | Descripción |
|---|---|
| `make up` / `make down` | Compose de desarrollo |
| `make logs` / `make ps` / `make shell` | Observar o entrar al backend |
| `make migrate` | Migraciones + seed (`init`) |
| `make makemigration m="msg"` | Nueva revisión Alembic |
| `make test` / `make lint` / `make fmt` | Calidad |
| `make gen-api` | Regenera `openapi.json` + tipos TS |
| `make prod-up` / `make prod-down` | Compose con imagen `lean` |
| `make clean` | `compose down -v` |

## Variables de entorno

Copia `.env.example` → `.env`. Lo importante:

| Variable | Uso |
|---|---|
| `POSTGRES_*` | Credenciales del contenedor Postgres |
| `DATABASE_URL` | URL SQLAlchemy (local con `uv`; en Compose se inyecta) |
| `CORS_ORIGINS` | Orígenes extra; vacío = mismo origen |
| `SEED_DATA` | `true` inserta items de ejemplo en `init` |
| `ENVIRONMENT` | `development` / `production` |

El backend carga el `.env` de la **raíz del monorepo**.

## Contrato OpenAPI → TypeScript

```bash
make gen-api
```

1. Exporta el OpenAPI del backend a `frontend/openapi.json`
2. Genera `frontend/src/api/schema.d.ts`

El frontend **no** define interfaces a mano. Si cambias schemas/rutas, regenera y commitea ambos archivos. CI falla si quedan desfasados.

## Desarrollo sin Docker (opcional)

```bash
# Terminal 1 — Postgres ya levantado (p. ej. solo el servicio db)
cd backend && uv sync && uv run alembic upgrade head
uv run uvicorn app.main:app --reload --port 8000

# Terminal 2
cd frontend && npm ci && npm run dev
```

## Estructura

```
backend/          FastAPI, Alembic, tests
frontend/         React + Vite + TanStack Query
docker/           entrypoint (init = migraciones + seed)
Dockerfile        multi-etapa: frontend-dev | lean | dev
docker-compose.yml
docker-compose.prod.yml
k8s/              experimental / no soportado
vzt/              material de aprendizaje (ignorado por git)
```

## Calidad y CI

- Backend: Ruff, mypy, pytest
- Frontend: ESLint, TypeScript, Vitest
- Hooks: `pre-commit install` (opcional)
- GitHub Actions: lint/test backend y frontend, contrato OpenAPI, build de imagen `lean`

```bash
make test
make lint
```

## Kubernetes

Ver [`k8s/README.md`](k8s/README.md): **experimental**, no requerido para usar este kit.

## Licencia

MIT — ver `LICENSE`.
