# Verified Vehicle Marketplace

Trust-first marketplace module — not a classic classifieds site.

Vehicles listed from existing CarCare profiles carry:

- CarCare Verified badge (Premium+)
- Vehicle score 0–100 with reasons
- Service timeline, DTC history, AI listing copy / buyer Q&A

## Schema

Migration: `drizzle/0017_marketplace.sql`

Tables: `seller_profiles`, `dealer_accounts`, `dealer_members`, `vehicle_profiles`, `vehicle_scores`, `verification_reports`, `marketplace_listings`, `listing_photos`, `listing_favorites`, `marketplace_messages`, `marketplace_subscriptions`, `marketplace_payments`.

ORM: **Drizzle** (main app stack). Prisma remains only in `services/ai-assistant`.

## Plans

| Plan | Listings | Verified badge | Marketplace AI |
|------|----------|----------------|----------------|
| Free | 1 | no | no |
| Premium / Pro | unlimited* | yes | yes |
| Dealer account | org inventory + badge path | optional verified dealer | via owner plan |

\*practical ceiling 999

## Routes

- Public: `/[locale]/marketplace`, `/[locale]/marketplace/[slug]`
- Seller: `/[locale]/app/marketplace`, `/new`, `/dealer`
- API: `/api/v1/marketplace/listings`, `/listings/[slug]`, `/ask`, `/favorites`, `/dealer`

## Deploy

```bash
# apply SQL migration on Postgres, then rebuild web
psql "$DATABASE_URL" -f drizzle/0017_marketplace.sql
# or: npm run db:migrate / drizzle-kit migrate depending on your flow
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build web
```
