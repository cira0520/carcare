# Daily backups — CarCare Digital

Two layers:

| Layer | What | How |
|-------|------|-----|
| **DB (Docker)** | `carcare_digital` + `umami` Postgres dumps | Compose service `backup` (cron inside container) |
| **Full site (host)** | DB dumps + `.env.production` + MinIO + `data/` + compose snapshot | `scripts/backup-site.sh` via host crontab |

## 1. Database backup (already in Compose)

Service `backup` in `docker-compose.prod.yml`:

- Schedule: `BACKUP_CRON` (default `0 3 * * *` — 03:00 UTC daily)
- Retention: `BACKUP_KEEP_DAYS` (7), `BACKUP_KEEP_WEEKS` (4)
- Files: Docker volume `postgres_backups` → `/backups/daily/*.dump`

Ensure it is running:

```bash
cd /opt/carcare
docker compose -f docker-compose.prod.yml --env-file .env.production up -d backup
docker compose -f docker-compose.prod.yml --env-file .env.production logs --tail=30 backup
```

Manual dump:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production run --rm --entrypoint /usr/local/bin/backup-postgres.sh backup
```

List dumps:

```bash
docker run --rm -v "$(docker volume ls -q | grep postgres_backups$):/b:ro" alpine ls -lah /b/daily
```

### Restore one database

```bash
# Example: restore app DB from a custom-format dump
docker compose -f docker-compose.prod.yml --env-file .env.production stop web
# Copy dump into a temp container or mount the volume, then:
docker compose -f docker-compose.prod.yml --env-file .env.production exec -T postgres \
  pg_restore -U carcare -d carcare_digital --clean --if-exists < /path/to/carcare_digital_YYYYMMDD.dump
# Prefer: copy file into the postgres container first, then pg_restore -Fc
docker compose -f docker-compose.prod.yml --env-file .env.production up -d web
```

## 2. Full site backup (recommended)

On the VPS:

```bash
cd /opt/carcare
git pull origin main   # after this change is deployed
chmod +x scripts/backup-site.sh scripts/backup-postgres.sh
./scripts/backup-site.sh
```

Creates `backups/site/carcare_site_YYYYMMDD_HHMMSS.tar.gz` containing:

- Latest Postgres dumps (app + Umami)
- `.env.production` (mode 600)
- `data/` (APK, local uploads)
- MinIO volume tarball
- Compose / Caddyfile / git SHA

Retention default: **14 days** (`KEEP_DAYS=14`). Change with:

```bash
SITE_BACKUP_DIR=/var/backups/carcare KEEP_DAYS=30 ./scripts/backup-site.sh
```

### Host crontab (daily 03:30)

```bash
sudo crontab -e
```

```cron
30 3 * * * cd /opt/carcare && ./scripts/backup-site.sh >> /var/log/carcare-backup.log 2>&1
```

Optional offsite (another VPS / NAS):

```cron
45 3 * * * rsync -avz -e ssh /opt/carcare/backups/site/ user@backup-host:/backups/carcare/
```

**Do not** commit `backups/` or `.env.production` to git.

## 3. What is *not* in the site tarball

- Full Postgres data directory (logical dumps are enough)
- Caddy TLS certs (re-issued automatically via ACME)
- `node_modules` / image layers (rebuild from git + `docker compose up --build`)

## 4. Quick verify

```bash
ls -lah /opt/carcare/backups/site/
tar -tzf /opt/carcare/backups/site/carcare_site_*.tar.gz | head
```
