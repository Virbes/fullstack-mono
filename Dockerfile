# syntax=docker/dockerfile:1.7

ARG PY_VER=3.12
ARG NODE_VER=22

# =====================================================================
# FRONTEND
# =====================================================================

# Dependencias de Node (capa cacheada mientras no cambie package-lock.json)
FROM node:${NODE_VER}-slim AS frontend-base
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# Servidor de desarrollo de Vite (lo usa docker compose)
FROM frontend-base AS frontend-dev
COPY frontend/ ./
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# Compilación de producción -> /app/frontend/dist
FROM frontend-base as frontend-build
COPY frontend/ ./
# Vacío = mismo origen. Cambialo solo si el API vive en otro dominio.
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build



# =====================================================================
# BACKEND
# =====================================================================

# Base común: Python + uv + usuario sin privilegios + entrypoint
FROM python:${PY_VER}-slim-bookworm as python-base
# Pin de uv: al actualizar, cambia el tag (p. ej. 0.13.1) y reconstruye la imagen.
# Versiones: https://github.com/astral-sh/uv/releases
COPY --from=ghcr.io/astral-sh/uv:0.13.1 /uv /uvx /bin/
ENV PYTHONUNBUFFERED=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:${PATH}"
WORKDIR /app
RUN useradd --system --uid 1000 --create-home --shell /usr/sbin/nologin app
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/entrypoint.sh
ENTRYPOINT ["entrypoint.sh"]

# Dependencias de producción (sin las de desarrollo) en /opt/venv
FROM python-base AS python-deps
ENV UV_COMPILE_BYTECODE=1
COPY backend/pyproject.toml backend/uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --frozen --no-dev --no-install-project




# =====================================================================
# IMAGEN DE PRODUCCIÓN ("lean"): sin Node, sin herramientas de dev
# =====================================================================
FROM python-base AS lean
COPY --from=python-deps /opt/venv /opt/venv
COPY --chown=app:app backend/ /app/
# El frontend compilado vive en /app/static y lo sirve FastAPI
COPY --from=frontend-build --chown=app:app /app/frontend/dist /app/static
USER app
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]



# =====================================================================
# IMAGEN DE DESARROLLO ("dev"): incluye pytest, ruff, mypy y --reload
# =====================================================================
FROM python-base AS dev
ENV PYTHONDONTWRITEBYTECODE=1
COPY backend/pyproject.toml backend/uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --frozen --no-install-project
COPY --chown=app:app backend/ /app/
USER app
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
