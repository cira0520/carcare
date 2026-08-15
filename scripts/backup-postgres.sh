#!/bin/sh
# Daily Postgres dumps (app + Umami). Runs inside the `backup` Compose service.
set -eu

KEEP_DAYS="${BACKUP_KEEP_DAYS:-7}"
KEEP_WEEKS="${BACKUP_KEEP_WEEKS:-4}"
HOST="${POSTGRES_HOST:-postgres}"
USER="${POSTGRES_USER:-carcare}"
DB="${POSTGRES_DB:-carcare_digital}"
UMAMI_DB="${UMAMI_DB:-umami}"
export PGPASSWORD="${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}"

STAMP="$(date +%Y%m%d_%H%M%S)"
DOW="$(date +%u)" # 1=Mon … 7=Sun
DEST_DIR="/backups/daily"
WEEKLY_DIR="/backups/weekly"
mkdir -p "$DEST_DIR" "$WEEKLY_DIR"

dump_one() {
  name="$1"
  if ! psql -h "$HOST" -U "$USER" -d postgres -Atqc "SELECT 1 FROM pg_database WHERE datname='${name}'" | grep -q 1; then
    echo "[backup] skip ${name} (database missing)"
    return 0
  fi
  file="${DEST_DIR}/${name}_${STAMP}.dump"
  echo "[backup] dumping ${name} → ${file}"
  pg_dump -h "$HOST" -U "$USER" -d "$name" -Fc -f "$file"
  echo "[backup] ok ${name} ($(du -h "$file" | cut -f1))"
  if [ "$DOW" = "7" ]; then
    cp "$file" "${WEEKLY_DIR}/${name}_week_$(date +%Y%W).dump"
  fi
}

dump_one "$DB"
dump_one "$UMAMI_DB"

# Retention (busybox-friendly)
find "$DEST_DIR" -type f -name "*.dump" -mtime "+${KEEP_DAYS}" -delete 2>/dev/null || true
WEEKLY_KEEP=$((KEEP_WEEKS + 1))
# shellcheck disable=SC2012
ls -1t "$WEEKLY_DIR"/*.dump 2>/dev/null | tail -n "+${WEEKLY_KEEP}" | while read -r old; do
  rm -f "$old"
done

echo "[backup] retention: daily ${KEEP_DAYS}d, weekly ${KEEP_WEEKS}"
