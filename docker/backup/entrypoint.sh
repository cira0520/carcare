#!/bin/sh
set -eu

apk add --no-cache dcron >/dev/null

chmod +x /usr/local/bin/backup-postgres.sh

CRON_EXPR="${BACKUP_CRON:-0 3 * * *}"
echo "${CRON_EXPR} /usr/local/bin/backup-postgres.sh >> /var/log/backup.log 2>&1" > /etc/crontabs/root

echo "[backup] scheduled: ${CRON_EXPR}"
# Run once on start so the volume is not empty after first deploy
/usr/local/bin/backup-postgres.sh || true

exec crond -f -l 8
