# Trust-first Vehicle Marketplace

Value is **buyer trust**, not listing volume.

Three trust tiers:

| Tier | Seal | What’s included | Plan gate |
|------|------|-----------------|-----------|
| 🟢 **Basic** | none | Simple “car for sale” | Free+ |
| 🔵 **CarCare Verified** | verified badge | VIN, service history, CarCare score, AI analysis | Premium+ |
| 🟣 **CarCare Certified** | certified badge | Inspection-grade history, workshop-verified services, diagnostics, full report | Pro |

## Schema / migrations

Canonical apply path: `./scripts/migrate-with-psql.sh` (see `drizzle/README.md`).

| File | Purpose |
|------|---------|
| `0017_marketplace.sql` | Core marketplace tables |
| `0018_marketplace_trust_tiers.sql` | Idempotent trust tier columns |
| `0019_marketplace_active_vehicle_uidx.sql` | Partial unique index — new listing after sold/archived |

<<<<<<< HEAD
- `drizzle/0018_marketplace.sql` — marketplace tables (includes `trust_tier`, `certified_badge`)
- `drizzle/0019_marketplace_trust_tiers.sql` — idempotent upgrade for existing DBs
=======
ORM: **Drizzle** in the main app. Production AI is `src/features/advisor` (+ marketplace AI). Optional future RAG microservice: `services/ai-assistant/` (scaffold only).
>>>>>>> origin/cursor/marketplace-roadmap-0591

`marketplace_subscriptions` / `marketplace_payments` are a reporting ledger (`syncMarketplaceSubscription` on listing create). Stripe remains billing source of truth.

## Publish gates

1. Plan `marketplaceMaxTrustTier` (editable in Admin → Billing)
2. Vehicle evidence via `evaluateTierRequirements` + seller checklist UI
3. Drafts allowed incomplete; publish fails with `TIER_REQUIREMENTS`

## Messaging & lifecycle

- Buyer → seller messages on public listing; inbox on `/app/marketplace`
- Seller can **Publish / Mark sold / Archive**
- Sold/archived frees `vehicle_id` for a new active listing

## Routes

- Public: `/[locale]/marketplace`, `/[locale]/marketplace/[slug]`
- Seller: `/[locale]/app/marketplace`, `/new`, `/dealer`
- API: see `GET /api/v1` (listings, eligibility, messages, favorites, dealer)

API errors use `{ error, status, message, detail? }` (`src/lib/api/auth.ts`).

## Deploy

```bash
<<<<<<< HEAD
psql "$DATABASE_URL" -f drizzle/0018_marketplace.sql
psql "$DATABASE_URL" -f drizzle/0019_marketplace_trust_tiers.sql
=======
cd /opt/carcare
git pull
./scripts/migrate-with-psql.sh
>>>>>>> origin/cursor/marketplace-roadmap-0591
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build web
```
