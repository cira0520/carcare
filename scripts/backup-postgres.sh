#!/bin/sh
set -eu

KEEP_DAYS="${BACKUP_KEEP_DAYS:-7}"
KEEP_WEEKS="${BACKUP_KEEP_WEEKS:-4}"
HOST="${POSTGRES_HOST:-postgres}"
USER="${POSTGRES_USER:-carcare}"
DB="${POSTGRES_DB:-carcare_digital}"
export PGPASSWORD="${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}"

STAMP="$(date +%Y%m%d_%H%M%S)"
DOW="$(date +%u)" # 1=Mon … 7=Sun
DEST_DIR="/backups/daily"
WEEKLY_DIR="/backups/weekly"
mkdir -p "$DEST_DIR" "$WEEKLY_DIR"

FILE="${DEST_DIR}/${DB}_${STAMP}.dump"
echo "[backup] dumping ${DB} → ${FILE}"
pg_dump -h "$HOST" -U "$USER" -d "$DB" -Fc -f "$FILE"
echo "[backup] ok ($(du -h "$FILE" | cut -f1))"

# Keep a weekly copy on Sundays
if [ "$DOW" = "7" ]; then
  cp "$FILE" "${WEEKLY_DIR}/${DB}_week_$(date +%Y%W).dump"
fi

# Retention (busybox-friendly)
find "$DEST_DIR" -type f -name "*.dump" -mtime "+${KEEP_DAYS}" -delete 2>/dev/null || true
# Keep newest N weekly dumps
# shellcheck disable=SC2012
ls -1t "$WEEKLY_DIR"/*.dump 2>/dev/null | tail -n +"$((KEEP_WEEKS + 1))" | while read -r old; do
  rm -f "$old"
done

echo "[backup] retention: daily ${KEEP_DAYS}d, weekly ${KEEP_WEEKS}"
