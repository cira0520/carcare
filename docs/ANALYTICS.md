# Site analytics (Umami)

Dashboard: **`https://carcaredigital.com/umami`** (same domain — no subdomain DNS).

## Quick setup (VPS)

```bash
cd /opt/carcare
git fetch origin && git reset --hard origin/main

# If .env.production does not exist yet:
cp .env.production.example .env.production
nano .env.production   # DOMAIN, POSTGRES_*, UMAMI_APP_SECRET

chmod +x scripts/setup-umami.sh scripts/ensure-umami-db.sh
./scripts/setup-umami.sh
```

First build takes **~10–15 minutes**. Then open `/umami`, login `admin` / `umami`, change password, create website, set `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, rebuild `web`.

## Manual steps

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production build umami
docker compose -f docker-compose.prod.yml --env-file .env.production up -d umami caddy
```

## Required `.env.production`

```bash
UMAMI_APP_SECRET=...          # openssl rand -hex 32
NEXT_PUBLIC_UMAMI_WEBSITE_ID= # after creating website in Umami UI
NEXT_PUBLIC_UMAMI_URL=https://carcaredigital.com/umami
UMAMI_API_URL=http://umami:3000/umami
UMAMI_USERNAME=admin
UMAMI_PASSWORD=...
```

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Build: `Ignored build scripts` | Pull latest main — Dockerfile pins **pnpm 9** |
| Build: `Missing or invalid database` | Pull latest — `DATABASE_TYPE=postgresql` in builder |
| Umami container restarting | `./scripts/ensure-umami-db.sh` — DB `umami` missing on old Postgres volume |
| `/umami` 502 | `docker compose logs umami --tail 50` — wait for healthcheck (90s start) |
| Admin analytics empty | Set `UMAMI_USERNAME` / `UMAMI_PASSWORD`, restart `web` |

## Architecture

- Image: `docker/umami/Dockerfile` (Umami **v2.18.1**, `BASE_PATH=/umami`)
- Proxy: Caddy `handle /umami*` → `umami:3000`
- Tracker: `https://$DOMAIN/umami/script.js`
- Admin stats: `/admin/analytics` via Umami API
