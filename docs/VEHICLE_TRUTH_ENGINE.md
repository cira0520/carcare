# Vehicle Truth Engine

CarCare Digital’s **Vehicle Truth Engine** adds a data-trust layer on top of the existing digital service book.

> CarCare Digital doesn’t just store vehicle history.  
> It tells you how much of that history you can trust.

## Core distinctions

| Concept | Meaning |
|--------|---------|
| **Vehicle Health** | How mechanically/operationally healthy the vehicle *appears* from available data |
| **Vehicle Integrity** | How trustworthy and complete the vehicle’s *history/data* are |
| **Purchase assessment** | Whether buying looks reasonable given available evidence |

These scores are never merged into one number.

AI estimates are never shown as verified facts.

Conflict language is non-accusatory: “possible mileage inconsistency”, “verification recommended” — never “fraud detected” from algorithms alone.

## Architecture (existing stack)

- Next.js App Router + Drizzle/Postgres
- Reuses: `service_records.verification_status`, `vehicle_documents`, `service_attachments`, passport share tokens (`/p/[token]`), workshop publish → `workshop_confirmed`, AI advisor context providers, billing entitlements

## New tables (`drizzle/0026_vehicle_truth_engine.sql`)

- `vehicle_evidence` — evidence graph (links existing documents/services)
- `vehicle_claims` — factual claims with source / status / confidence
- `vehicle_conflicts` — detected conflicts (idempotent by fingerprint)
- `truth_audit_events` — audit trail for verified/locked records
- `vehicle_integrity_scores` — cached integrity components
- `truth_correction_requests` — corrections for locked verified records
- `passport_transfers` — secure transferable passport (expires, revocable)

Also on `service_records`:

- `content_hash` — SHA-256 integrity anchor (`DatabaseHash` provider)
- `locked_at` — blocks silent edits of workshop-verified history

## Services (`src/features/truth-engine/`)

| Module | Role |
|--------|------|
| `rules.ts` | Centralized confidence bands & source priority |
| `mileage.ts` | Mileage timeline, conflicts, multi-source confirmation, mileage integrity |
| `evidence.ts` | Per-service evidence score |
| `integrity.ts` | Vehicle Integrity Score |
| `health.ts` | Separate health score |
| `hash.ts` | `IntegrityAnchorProvider` (DatabaseHash now; blockchain later) |
| `service.ts` | Snapshot assembly, cache refresh, AI context |
| `transfer.ts` | Passport transfer (vehicle data only — no owner PII) |
| `purchase.ts` / `compare.ts` / `seller-questions.ts` | Buying tools |

## UI

- Vehicle detail → Truth Engine entry
- `/app/vehicles/[id]/truth` — Truth Report (What we know / don’t know / conflicts / timeline / integrity / health)
- `/app/vehicles/[id]/truth/transfer` — generate/accept transfer codes
- Existing passport share + QR unchanged (`passport_token`)

## API

`GET /api/v1/vehicles/:id/truth?locale=en&refresh=1&ai=1`

## Confidence (documented)

Configured in `rules.ts` — do not scatter magic numbers:

- USER_REPORTED 30–50  
- WORKSHOP_RECORD 70–85  
- DOCUMENTED_WORKSHOP_RECORD 85–95  
- OBD 90–98  
- MULTIPLE_INDEPENDENT_SOURCES 95–100  
- AI_ESTIMATE 0–25, status `ESTIMATED` (never verified)

## Verified records

When status becomes `workshop_confirmed` (owner confirm or workshop publish):

1. Compute content hash  
2. Set `locked_at`  
3. Append audit events  

Further edits create a **correction request** + audit event instead of overwriting.

## Migrations

```bash
./scripts/migrate-with-psql.sh
```

Safe / additive only. Never wipe production data.

> If another branch also ships `0026_*.sql` (e.g. web push), renumber one migration before merge.

## Tests

```bash
npm test -- src/features/truth-engine/truth-engine.test.ts
```

## Intentionally deferred / future

- Full OBD ingest pipeline (observations already accept `OBD` source)
- Blockchain `IntegrityAnchorProvider` implementation
- Admin moderation UI for all correction queues
- Push notification hooks when push PR is merged
- Deep workshop trust score with dispute rates (needs more data)

## Product language

CarCare Verified means: *integrity of available records was evaluated by the verification system* — not that the car is guaranteed authentic, safe, or fraud-free.
