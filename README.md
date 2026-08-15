# CarCare Digital

Digital vehicle passport — service history, costs, fuel consumption, documents, reminders, and a verified history a buyer can check. The **Vehicle Truth Engine** adds provenance, confidence, conflict detection, and a Vehicle Integrity Score (separate from health).

Live: [carcaredigital.com](https://carcaredigital.com)

The platform has three surfaces:

- **Drivers (B2C)** — `/{locale}/app` — garage, service book, expenses, fuel log, reminders, AI assistant, QR passport, marketplace
- **Workshops (B2B)** — `/{locale}/workshop` — customers, vehicles, work orders, service records, team, communications, stats
- **Platform admin** — `/{locale}/admin` — users, workshops, billing, AI config, analytics, audit

Locales: `en`, `sr`, `de`.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Backend | Next.js server actions + route handlers (`/api/*`) |
| Database | PostgreSQL 16 + Drizzle ORM (PGlite for local dev) |
| Auth | Built-in sessions (bcrypt + Postgres), TOTP 2FA for admins |
| Storage | S3-compatible (MinIO locally, S3/R2 in production) |
| Payments | Lemon Squeezy / FastSpring (cards) + NOWPayments (crypto) + admin manual activation |
| AI | OpenAI-compatible provider, or the local RAG service in `services/ai-assistant` |
| Analytics | Umami (self-hosted at `/umami`) |
| Errors | Sentry |
| Mobile | React Native / Expo (`mobile/`) |

## Requirements

- Node.js ≥ 20
- Docker (only for Postgres + MinIO; local dev works without it)

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Local development defaults to **PGlite** (Postgres in a file), so no Docker is needed:

```
DATABASE_URL=pglite:./data/carcare
```

To use real Postgres instead:

```bash
docker compose up -d postgres
# .env.local
# DATABASE_URL=postgresql://carcare:carcare@localhost:5432/carcare_digital
npm run db:push
```

Then open http://localhost:3000. Health check: `/api/health` (`?ready=1` also probes the database).

### Admin panel

Set these before first boot to create the initial super admin:

```
ADMIN_BOOTSTRAP_EMAIL=admin@example.com
ADMIN_BOOTSTRAP_PASSWORD=change-me-min-10-chars
```

Then sign in at `/en/admin/login`. Enable TOTP under admin settings.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript, no emit |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (vitest) |
| `npm run test:e2e` | Playwright end-to-end tests |
| `npm run test:smoke` | HTTP smoke checks + auth e2e |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:migrate` | Apply migrations |
| `npm run db:studio` | Drizzle Studio |
| `npm run docker:up` | Start Postgres + MinIO |

CI runs typecheck, lint, unit tests, and build on every pull request.

## Project layout

```
src/
├── app/                    # App Router: [locale] pages, /api routes, /media, /api/files
├── components/             # Shared UI (skeletons, error states, chrome)
├── features/               # Domain modules
│   ├── vehicles/           #   garage + owner-side vehicle linking
│   ├── service-book/       #   service records, parts, verification
│   ├── fuel/               #   fill-ups + full-to-full consumption
│   ├── expenses/           #   costs, currency conversion, analytics
│   ├── documents/          #   uploads + owner-only access checks
│   ├── maintenance/        #   reminders + cron notifications
│   ├── advisor/            #   AI assistant, DTC knowledge, quotas
│   ├── passport/           #   public QR vehicle passport
│   ├── marketplace/        #   listings, scoring, trust tiers, messaging
│   ├── workshop/           #   B2B portal, RBAC, vehicle links
│   ├── communications/     #   channels (email real; others env-gated)
│   ├── billing/            #   plans, entitlements, Stripe, PDF reports
│   └── admin/              #   platform admin, RBAC, analytics
├── lib/
│   ├── auth/               # sessions, cookies, passwords, validators
│   ├── db/                 # Drizzle client, schema, constants
│   ├── storage/            # S3 client, media visibility, file signatures
│   ├── security/           # rate limiting
│   └── env.ts              # env schema (fails fast in production)
└── messages/               # en / sr / de translations
```

Other top-level directories: `drizzle/` (SQL migrations), `e2e/` (Playwright), `mobile/` (Expo app), `services/ai-assistant/` (optional local AI service), `scripts/` (ops helpers), `docs/`.

## File access

Uploads are proxied by the app; the bucket is never public.

- `/media/<key>` — public assets only (vehicle photos, used by the public passport and marketplace)
- `/api/files/<key>` — documents and service attachments; requires a session (cookie or Bearer) and verifies the file belongs to a vehicle the caller owns
- Object storage (MinIO) is private; public photos use `/media/vehicles|partners/...` only


## Environment

See [`.env.example`](.env.example) for the full list. Required in production:

- `DATABASE_URL`
- `CRON_SECRET` (protects `/api/cron/*`)
- `ADMIN_2FA_TICKET_SECRET` or `AUTH_SECRET`

Optional integrations degrade gracefully when unset: Stripe, OpenAI / local AI service, Resend email, Umami analytics, S3 storage, crypto payments.

## Documentation

| Topic | File |
|-------|------|
| Production checklist | [docs/PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md) |
| Plans and entitlements | [docs/PLANS.md](docs/PLANS.md) |
| Analytics (Umami) | [docs/ANALYTICS.md](docs/ANALYTICS.md) |
| AI assistant | [docs/AI_ASSISTANT.md](docs/AI_ASSISTANT.md) |
| Local AI (Ollama) | [docs/LOCAL_AI.md](docs/LOCAL_AI.md) |
| Marketplace | [docs/MARKETPLACE.md](docs/MARKETPLACE.md) |
| Manual memberships | [docs/MANUAL_MEMBERSHIP.md](docs/MANUAL_MEMBERSHIP.md) |
| QA smoke suite | [docs/QA_SMOKE.md](docs/QA_SMOKE.md) |
| Backups | [docs/BACKUP.md](docs/BACKUP.md) |
| Premium UI | [docs/PREMIUM_UI.md](docs/PREMIUM_UI.md) |
| Web Push | [docs/WEB_PUSH.md](docs/WEB_PUSH.md) |
| Vehicle Intelligence | [docs/VEHICLE_INTELLIGENCE.md](docs/VEHICLE_INTELLIGENCE.md) |
| Vehicle Truth Engine | [docs/VEHICLE_TRUTH_ENGINE.md](docs/VEHICLE_TRUTH_ENGINE.md) |
| Mobile app | [mobile/README.md](mobile/README.md) |

## Deployment

Production runs on Docker Compose behind Caddy:

```bash
cd /opt/carcare
git pull origin main
./scripts/migrate-with-psql.sh
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
curl -sS 'https://carcaredigital.com/api/health?ready=1'
```

Daily cron jobs (`expire-plans`, `maintenance-reminders`, `communications`) authenticate with `CRON_SECRET`. See the production checklist for details.

## License

Private project.
