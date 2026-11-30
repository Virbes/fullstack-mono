.DEFAULT_GOAL := help
COMPOSE := docker compose
PROD := docker compose -f docker-compose.prod.yml

.PHONY: help up down start stop logs ps shell migrate makemigration test lint fmt gen-api prod-up prod-down clean

help: ## Muestra esta ayuda
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "};{printf "  %-16s %s\n", $$1, $$2}'

up: ## Levanta el entorno de desarrollo (build + segundo plano)
	$(COMPOSE) up --build -d

down: ## Detiene y elimina los contenedores de desarrollo
	$(COMPOSE) down

start: ## Arranca contenedores ya creados (sin rebuild)
	$(COMPOSE) start

stop: ## Detiene el entorno de desarrollo
	$(COMPOSE) stop

logs: ## Sigue los logs del backend y frontend
	$(COMPOSE) logs -f backend frontend

ps: ## Estado de los contenedores
	$(COMPOSE) ps

shell: ## Shell dentro del contenedor del backend
	$(COMPOSE) exec backend sh

migrate: ## Aplica migraciones (servicio init)
	$(COMPOSE) run --rm init

makemigration: ## Crea una migración: make makemigration m="mensaje"
	cd backend && uv run alembic revision --autogenerate -m "$(m)"

test: ## Tests de backend y frontend
	cd backend && uv run pytest -q
	cd frontend && npm run test

lint: ## Lint y tipos de backend y frontend
	cd backend && uv run ruff check . && uv run mypy app
	cd frontend && npm run lint && npm run typecheck

fmt: ## Formatea el código Python
	cd backend && uv run ruff format . && uv run ruff check --fix .

gen-api: ## Regenera openapi.json y los tipos TypeScript
	cd backend && uv run python -m app.export_openapi > ../frontend/openapi.json
	cd frontend && npm run gen:api

prod-up: ## Levanta la imagen de producción en local
	$(PROD) up --build -d

prod-down: ## Detiene el entorno de producción local
	$(PROD) down

clean: ## Borra contenedores, volúmenes y datos de desarrollo
	$(COMPOSE) down -v
