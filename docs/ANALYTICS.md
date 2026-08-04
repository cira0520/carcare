# Site analytics (Umami)

CarCare uses **self-hosted Umami** (privacy-friendly) for:

- Pageviews & unique visitors
- Monthly totals (this month vs last month)
- **Country and region** breakdown
- Top pages & referrers

## Where to look

| Surface | URL |
|---------|-----|
| Admin summary | `/[locale]/admin/analytics` |
| Full Umami UI | **`https://umami.$DOMAIN`** (required) |
| Tracker script | `https://$DOMAIN/umami/script.js` (same-origin proxy) |

> The official Umami Docker image serves at `/` only. Runtime `BASE_PATH` does **not** work and shows “Page not found”. Use the **subdomain**.

## DNS

Create an **A/AAAA** record: `umami` → same IP as `$DOMAIN`.

## One-time setup on VPS

```bash
cd /opt/carcare
git fetch origin && git reset --hard origin/main

# Ensure umami + caddy pick up the new Caddyfile
docker compose -f docker-compose.prod.yml --env-file .env.production up -d umami caddy

# Open https://umami.carcaredigital.com
# First login: admin / umami  → change password immediately
# Settings → Websites → Add → copy Website ID

# .env.production:
# NEXT_PUBLIC_UMAMI_WEBSITE_ID=<id>
# NEXT_PUBLIC_UMAMI_URL=https://carcaredigital.com/umami
# UMAMI_DASHBOARD_URL=https://umami.carcaredigital.com
# UMAMI_API_URL=http://umami:3000
# UMAMI_USERNAME=admin
# UMAMI_PASSWORD=<new-password>

docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build web
```

## Notes

- Tracker: `src/components/analytics/UmamiAnalytics.tsx`
- Admin API: `src/features/admin/site-analytics/` (talks to `http://umami:3000`)
- Geolocation needs client IP via Caddy (`X-Forwarded-For`)
