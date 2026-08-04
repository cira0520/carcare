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
| **Add website: "Unexpected end of JSON input"** | Run `./scripts/umami-doctor.sh` then `./scripts/create-umami-website.sh` (API bypasses UI). Log out/in after password change. |
| **`website.share_id` does not exist** (HTTP 500) | `./scripts/repair-umami-db.sh .env.production` then re-run create script |
| Admin analytics empty | Set `UMAMI_USERNAME` / `UMAMI_PASSWORD`, restart `web` |

### "Unexpected end of JSON input" when adding a website

The Umami UI calls `POST /umami/api/websites`. That error means the response body was **empty** (not valid JSON).

On the VPS:

```bash
cd /opt/carcare
git pull origin main
chmod +x scripts/umami-doctor.sh scripts/create-umami-website.sh
./scripts/umami-doctor.sh
```

If the doctor shows internal create works but the browser fails: log out, hard-refresh, log in again.

Create the website via CLI (set `UMAMI_PASSWORD` in `.env.production` first):

```bash
./scripts/create-umami-website.sh .env.production "CarCare Digital" carcaredigital.com
```

Then add `NEXT_PUBLIC_UMAMI_WEBSITE_ID` from the script output and rebuild `web`.

## Architecture

- Image: `docker/umami/Dockerfile` (Umami **v2.18.1**, `BASE_PATH=/umami`)
- Proxy: Caddy `handle /umami*` → `umami:3000`
- Tracker: `https://$DOMAIN/umami/script.js`
- Admin stats: `/admin/analytics` via Umami API
