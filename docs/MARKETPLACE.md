# Trust-first Vehicle Marketplace

Value is **buyer trust**, not listing volume.

Three trust tiers:

| Tier | Seal | What’s included | Plan gate |
|------|------|-----------------|-----------|
| 🟢 **Basic** | none | Simple “car for sale” | Free+ |
| 🔵 **CarCare Verified** | verified badge | VIN, service history, CarCare score, AI analysis | Premium+ |
| 🟣 **CarCare Certified** | certified badge | Inspection-grade history, workshop-verified services, diagnostics, full report | Pro |

Harder for competitors to copy than “another classifieds site.”

## Schema

Migrations:

- `drizzle/0018_marketplace.sql` — marketplace tables (includes `trust_tier`, `certified_badge`)
- `drizzle/0019_marketplace_trust_tiers.sql` — idempotent upgrade for existing DBs

Key listing fields: `trust_tier` (`basic` \| `verified` \| `certified`), `verified_badge`, `certified_badge`.

ORM: **Drizzle** (main app). Prisma remains only in `services/ai-assistant`.

## Publish gates

Publishing a tier checks:

1. Plan entitlement (`marketplaceMaxTrustTier`)
2. Vehicle evidence via `evaluateTierRequirements` (`src/features/marketplace/tiers.ts`)

Verified needs VIN + ≥2 services + score.  
Certified adds ≥4 services, workshop-confirmed service, documents, score ≥70, verification report, diagnostic snapshot.

Drafts may be saved even when requirements are incomplete; publish fails with `TIER_REQUIREMENTS`.

## Routes

- Public: `/[locale]/marketplace`, `/[locale]/marketplace/[slug]`
- Seller: `/[locale]/app/marketplace`, `/new`, `/dealer`
- API: `/api/v1/marketplace/listings` (`?tier=`, `trustTier` on POST), `/listings/[slug]`, `/ask`, `/favorites`, `/dealer`

## Deploy

```bash
psql "$DATABASE_URL" -f drizzle/0017_marketplace.sql
psql "$DATABASE_URL" -f drizzle/0018_marketplace_trust_tiers.sql
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build web
```
