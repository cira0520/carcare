# Vehicle Intelligence Platform

CarCare Digital extends the garage into a **Vehicle Passport + Health Score + predictive maintenance + cost analytics** layer — without inventing vehicle history.

## What exists (reused)

- Vehicles, VIN decode, service book, documents vault, expenses, fuel logs
- DTC / faults + AI advisor context
- Public passport (`/p/{token}`)
- PDF export, marketplace score (separate trust score)
- Workshop B2B / work orders (architecture already present)

## What this phase adds

| Feature | Path |
|---------|------|
| Health Score 0–100 (explainable, insufficient-data aware) | `src/features/health/` |
| Passport / Intelligence hub | `/app/vehicles/[id]/intelligence` |
| Predictive next-service estimate | `src/features/maintenance/prediction.ts` |
| Ownership cost analytics | `src/features/analytics/vehicle-cost.ts` |
| Dashboard health + DTC | `src/features/dashboard/` |
| Richer PDF report | `src/features/billing/report-pdf.ts` |
| DTC panel on vehicle detail | `FaultsPanel` |
| AI context: health + prediction | `healthIntelligenceProvider` |
| OBD telemetry abstraction (stub) | `src/features/telemetry/providers.ts` |

## Rules

- Missing data → **Insufficient data**, never treated as perfect.
- Predictions use language: estimated / recommended — not guaranteed failure dates.
- Cost analytics labeled “based on available records”.
- DTC analysis remains possible causes, not confirmed diagnosis.

## Intentionally later

- Full sales-report privacy picker (reuse public passport for now)
- Service marketplace launch with real workshops
- Fleet console beyond workshop B2B
- Live OBD Bluetooth ingest
- Document expiry reminders (needs `expires_at` column — not in this migration)

## Deploy

No new env vars required for Health Score / hub.  
No destructive DB migration in this phase (computed live).

```bash
cd /opt/carcare
git fetch origin && git checkout main && git reset --hard origin/main
docker compose -f docker-compose.prod.yml --env-file .env.production build --no-cache web
docker compose -f docker-compose.prod.yml --env-file .env.production up -d web
```
