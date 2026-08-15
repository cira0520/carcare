#!/usr/bin/env bash
# Full-site daily backup on the VPS host (DB dumps + env + MinIO + APK + compose).
# Usage (from /opt/carcare):
#   ./scripts/backup-site.sh
#   SITE_BACKUP_DIR=/var/backups/carcare KEEP_DAYS=14 ./scripts/backup-site.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

COMPOSE=(docker compose -f docker-compose.prod.yml --env-file .env.production)
KEEP_DAYS="${KEEP_DAYS:-14}"
DEST_ROOT="${SITE_BACKUP_DIR:-${ROOT}/backups/site}"
STAMP="$(date +%Y%m%d_%H%M%S)"
OUT="${DEST_ROOT}/${STAMP}"
mkdir -p "$OUT"

echo "[site-backup] → ${OUT}"

# --- 1) Postgres (app + umami) via existing backup service / one-shot ---
if ${COMPOSE[@]} ps --status running -q backup 2>/dev/null | grep -q .; then
  echo "[site-backup] triggering in-container postgres backup…"
  ${COMPOSE[@]} exec -T backup /usr/local/bin/backup-postgres.sh || true
else
  echo "[site-backup] running one-shot postgres dump…"
  ${COMPOSE[@]} run --rm --no-deps --entrypoint /usr/local/bin/backup-postgres.sh backup
fi

# Copy latest dumps from the named volume into this snapshot
PG_VOL="$(${COMPOSE[@]} volume ls -q 2>/dev/null | grep -E 'postgres_backups$' | head -1 || true)"
if [[ -z "${PG_VOL}" ]]; then
  # Fallback: docker volume list by project label
  PG_VOL="$(docker volume ls -q | grep -E 'postgres_backups$' | head -1 || true)"
fi
if [[ -n "${PG_VOL}" ]]; then
  mkdir -p "${OUT}/postgres"
  docker run --rm \
    -v "${PG_VOL}:/backups:ro" \
    -v "${OUT}/postgres:/out" \
    alpine:3.20 \
    sh -c 'cp -a /backups/daily/. /out/ 2>/dev/null || true; ls -la /out'
  echo "[site-backup] postgres dumps copied"
else
  echo "[site-backup] WARN: postgres_backups volume not found"
fi

# --- 2) Secrets / config (do not commit; keep on disk / offsite only) ---
if [[ -f .env.production ]]; then
  install -m 600 .env.production "${OUT}/env.production"
  echo "[site-backup] .env.production"
fi
for f in docker-compose.prod.yml Caddyfile package.json; do
  [[ -f "$f" ]] && cp -a "$f" "${OUT}/"
done
git rev-parse HEAD >"${OUT}/git-sha.txt" 2>/dev/null || echo "unknown" >"${OUT}/git-sha.txt"

# --- 3) Local APK / uploads ---
if [[ -d data ]]; then
  tar -C "$ROOT" -czf "${OUT}/data.tgz" data
  echo "[site-backup] data/ → data.tgz"
fi

# --- 4) MinIO object storage ---
MINIO_VOL="$(docker volume ls -q | grep -E 'minio_data$' | head -1 || true)"
if [[ -n "${MINIO_VOL}" ]]; then
  docker run --rm \
    -v "${MINIO_VOL}:/data:ro" \
    -v "${OUT}:/out" \
    alpine:3.20 \
    tar -C /data -czf /out/minio_data.tgz .
  echo "[site-backup] minio_data → minio_data.tgz ($(du -h "${OUT}/minio_data.tgz" | cut -f1))"
else
  echo "[site-backup] WARN: minio_data volume not found"
fi

# --- 5) Manifest + pack ---
{
  echo "stamp=${STAMP}"
  echo "host=$(hostname 2>/dev/null || echo unknown)"
  echo "root=${ROOT}"
  date -u +"utc=%Y-%m-%dT%H:%M:%SZ"
  du -sh "${OUT}"/* 2>/dev/null || true
} >"${OUT}/MANIFEST.txt"

# Single archive for offsite copy
ARCHIVE="${DEST_ROOT}/carcare_site_${STAMP}.tar.gz"
tar -C "${DEST_ROOT}" -czf "${ARCHIVE}" "${STAMP}"
chmod 600 "${ARCHIVE}" "${OUT}/env.production" 2>/dev/null || true
echo "[site-backup] archive ${ARCHIVE} ($(du -h "${ARCHIVE}" | cut -f1))"

# Optional: drop the unpacked dir to save space (keep only .tar.gz)
if [[ "${KEEP_UNPACKED:-0}" != "1" ]]; then
  rm -rf "${OUT}"
fi

# Retention (local)
find "${DEST_ROOT}" -maxdepth 1 -type f -name 'carcare_site_*.tar.gz' -mtime "+${KEEP_DAYS}" -delete 2>/dev/null || true
find "${DEST_ROOT}" -maxdepth 1 -mindepth 1 -type d -mtime "+${KEEP_DAYS}" -exec rm -rf {} + 2>/dev/null || true

# --- 6) Optional offsite: Google Drive / S3 / etc via rclone ---
# Example: RCLONE_REMOTE="gdrive:CarCare/backups" ./scripts/backup-site.sh
if [[ -n "${RCLONE_REMOTE:-}" ]]; then
  if ! command -v rclone >/dev/null 2>&1; then
    echo "[site-backup] ERROR: RCLONE_REMOTE is set but rclone is not installed" >&2
    echo "[site-backup] Install: curl https://rclone.org/install.sh | sudo bash" >&2
    exit 1
  fi
  echo "[site-backup] uploading to ${RCLONE_REMOTE} …"
  # Copy only archives (contains .env — treat Drive folder as private)
  rclone copy "${DEST_ROOT}" "${RCLONE_REMOTE}" \
    --include "carcare_site_*.tar.gz" \
    --transfers 2 \
    --checkers 4 \
    --log-level INFO
  # Optional remote retention (delete Drive files older than KEEP_DAYS)
  if [[ "${RCLONE_PURGE_OLD:-1}" = "1" ]]; then
    rclone delete "${RCLONE_REMOTE}" \
      --include "carcare_site_*.tar.gz" \
      --min-age "${KEEP_DAYS}d" \
      --rmdirs || true
  fi
  echo "[site-backup] rclone upload ok"
fi

echo "[site-backup] done (keep ${KEEP_DAYS} days under ${DEST_ROOT})"
if [[ -z "${RCLONE_REMOTE:-}" ]]; then
  echo "[site-backup] offsite: set RCLONE_REMOTE=gdrive:CarCare/backups (see docs/BACKUP.md)"
  echo "[site-backup] or: rsync -avz ${DEST_ROOT}/ user@backup-host:/backups/carcare/"
fi
