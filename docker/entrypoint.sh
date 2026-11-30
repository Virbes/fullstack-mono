#!/bin/sh
set -e

if [ "$1" = "init" ]; then
  echo "[init] aplicando migraciones..."
  alembic upgrade head
  if [ "${SEED_DATA:-false}" = "true" ]; then
    echo "[init] cargando datos de ejemplo..."
    python -m app.seeders.seed
  fi
  echo "[init] listo"
  exit 0
fi

exec "$@"
