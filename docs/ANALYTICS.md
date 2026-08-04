# Site analytics (Umami)

CarCare uses **self-hosted Umami** (privacy-friendly, no cookies by default) for:

- Pageviews & unique visitors
- Monthly totals (this month vs last month)
- **Country and region** breakdown
- Top pages & referrers

## Where to look

| Surface | URL |
|---------|-----|
| Admin summary | `/[locale]/admin/analytics` |
| Full Umami UI | `https://$DOMAIN/umami` or `https://umami.$DOMAIN` |

## One-time setup on VPS

```bash
# 1) Ensure umami is up
docker compose -f docker-compose.prod.yml --env-file .env.production up -d umami

# 2) Open https://carcaredigital.com/umami
#    First login: admin / umami  → change password

# 3) Create website → copy Website ID into .env.production:
# NEXT_PUBLIC_UMAMI_WEBSITE_ID=...
# UMAMI_API_URL=http://umami:3000/umami
# UMAMI_USERNAME=admin
# UMAMI_PASSWORD=...

# 4) Rebuild web (NEXT_PUBLIC_* is baked at build time)
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build web
```

## Notes

- Tracker: `src/components/analytics/UmamiAnalytics.tsx` (loads when Website ID is set).
- Admin API client: `src/features/admin/site-analytics/`.
- Geolocation needs correct client IP via reverse proxy (Caddy sets `X-Forwarded-For`).
