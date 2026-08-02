#!/bin/sh
# Apply drizzle/*.sql via psql (run on host against compose postgres).
# Usage:
#   ./scripts/migrate-with-psql.sh
# Requires: docker compose project running + .env.production

set -eu
cd "$(dirname "$0")/.."

# Read a single KEY from .env.production without `source` (values may contain spaces).
env_get() {
  key="$1"
  default="$2"
  file=".env.production"
  if [ ! -f "$file" ]; then
    printf '%s' "$default"
    return
  fi
  line=$(grep -E "^${key}=" "$file" | tail -n 1 || true)
  if [ -z "$line" ]; then
    printf '%s' "$default"
    return
  fi
  val=${line#*=}
  # Strip surrounding single/double quotes
  case "$val" in
    \"*\") val=${val#\"}; val=${val%\"} ;;
    \'*\') val=${val#\'}; val=${val%\'} ;;
  esac
  printf '%s' "$val"
}

USER="$(env_get POSTGRES_USER carcare)"
DB="$(env_get POSTGRES_DB carcare_digital)"
COMPOSE="docker compose -f docker-compose.prod.yml --env-file .env.production"

echo "[migrate] ensuring schema_migrations…"
$COMPOSE exec -T postgres \
  psql -U "$USER" -d "$DB" -v ON_ERROR_STOP=1 <<'SQL'
CREATE TABLE IF NOT EXISTS schema_migrations (
  id text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
SQL

for f in $(ls drizzle/*.sql | sort); do
  id=$(basename "$f")
  exists=$($COMPOSE exec -T postgres \
    psql -U "$USER" -d "$DB" -tAc "SELECT 1 FROM schema_migrations WHERE id='${id}'" | tr -d '[:space:]')
  if [ "$exists" = "1" ]; then
    echo "[migrate] skip $id"
    continue
  fi
  echo "[migrate] apply $id"
  $COMPOSE exec -T postgres \
    psql -U "$USER" -d "$DB" -v ON_ERROR_STOP=1 < "$f"
  $COMPOSE exec -T postgres \
    psql -U "$USER" -d "$DB" -v ON_ERROR_STOP=1 \
    -c "INSERT INTO schema_migrations (id) VALUES ('${id}')"
done

echo "[migrate] done"
