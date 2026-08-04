# Site analytics (Umami)

CarCare uses **self-hosted Umami** on the **main domain** (no extra DNS):

| Surface | URL |
|---------|-----|
| Umami dashboard | **`https://carcaredigital.com/umami`** |
| Admin summary | `/admin/analytics` |
| Tracker script | `https://carcaredigital.com/umami/script.js` |

The Umami image is **built with `BASE_PATH=/umami`** (`docker/umami/Dockerfile`) because the official image does not support runtime subpaths.

## One-time setup on VPS

```bash
cd /opt/carcare
git fetch origin && git reset --hard origin/main

# First build takes ~10–15 min (clones Umami + npm build)
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build umami caddy

# Open https://carcaredigital.com/umami
# Login: admin / umami  → change password immediately
# Settings → Websites → Add → copy Website ID

# .env.production:
# NEXT_PUBLIC_UMAMI_WEBSITE_ID=<id>
# NEXT_PUBLIC_UMAMI_URL=https://carcaredigital.com/umami
# UMAMI_DASHBOARD_URL=https://carcaredigital.com/umami
# UMAMI_API_URL=http://umami:3000/umami
# UMAMI_USERNAME=admin
# UMAMI_PASSWORD=<new-password>

docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build web
```

## Troubleshooting

- **Page not found** — rebuild umami: `docker compose … up -d --build umami caddy`
- **Admin stats empty** — set `UMAMI_USERNAME` / `UMAMI_PASSWORD` in `.env.production`, restart `web`
- Subdomain `umami.$DOMAIN` is **not required** (optional; was causing Cloudflare 525)
