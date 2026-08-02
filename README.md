# CarCare Digital

Digitalni pasoš automobila — SaaS za servisnu istoriju, račune, troškove, kilometražu, dokumente i održavanje.

> **Status:** početni scaffold (struktura + konfiguracija). Poslovne funkcije još nisu implementirane.

## Stack

| Sloj | Tehnologija |
|------|-------------|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Backend | Next.js Route Handlers (`/api/*`) |
| Database | PostgreSQL 16 + Drizzle ORM (šema kasnije) |
| Auth | Supabase Auth (JWT util kao opcija za kasnije) |
| Storage | S3-kompatibilan (lokalno MinIO; produkcija R2/S3) |
| Infra | Docker Compose |

## Zahtevi

- **Node.js** ≥ 20
- **npm** (ili pnpm/yarn)
- **Docker Desktop** (za Postgres + MinIO)

## Brzi start

### 1. Zavisnosti

```bash
npm install
```

### 2. Environment

```bash
copy .env.example .env.local
```

### 3. Baza (bez Dockera)

Lokalno se koristi **PGlite** (Postgres u fajlu) — Docker nije potreban:

```bash
# već podešeno u .env.local:
# DATABASE_URL=pglite:./data/carcare
```

Ako kasnije instaliraš Docker Desktop, možeš preći na pravi Postgres:

```bash
docker compose up -d postgres
# u .env.local:
# DATABASE_URL=postgresql://carcare:carcare@localhost:5432/carcare_digital
npm run db:push
```

### 4. Dev server

```bash
npm run dev
```

Aplikacija: http://localhost:3000  
English: http://localhost:3000/en  
Srpski: http://localhost:3000/sr  
Registracija: http://localhost:3000/en/register  
Login: http://localhost:3000/en/login  
App (zaštićeno): http://localhost:3000/en/app  
Profil: http://localhost:3000/en/app/profile  
Health check: http://localhost:3000/api/health  
API scaffold: http://localhost:3000/api/v1

## Mobilna aplikacija (React Native / Expo)

Android + iOS klijent u folderu `mobile/` (vozila, servisi, sken računa, QR pasoš, AI asistent).

```bash
# terminal 1 — API
npm run dev

# terminal 2 — Expo
cd mobile
npm install
npm start
```

Detalji: [mobile/README.md](mobile/README.md). Auth: `POST /api/v1/auth/login` vraća Bearer token.

## Struktura projekta

```
carcare-digital/
├── docker/                  # Postgres init skripte
├── drizzle/                 # Migracije (generiše drizzle-kit)
├── public/                  # Statički asseti
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/
│   │   │   ├── health/      # Liveness probe
│   │   │   └── v1/          # Versionirani API (scaffold)
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx         # Placeholder landing
│   ├── components/ui/       # Deljene UI komponente
│   ├── features/            # Feature moduli (prazni stubovi)
│   │   ├── vehicles/
│   │   ├── service-book/
│   │   ├── expenses/
│   │   ├── documents/
│   │   ├── maintenance/
│   │   ├── advisor/
│   │   └── billing/
│   ├── lib/
│   │   ├── auth/            # Supabase Auth + JWT stubovi
│   │   ├── db/              # Drizzle client + schema
│   │   ├── storage/         # S3/R2/MinIO stub
│   │   ├── constants.ts
│   │   └── env.ts           # Zod env schema
│   ├── messages/            # i18n stubovi (sr / en)
│   └── types/
├── .env.example
├── .env.local.example
├── docker-compose.yml
├── Dockerfile
├── drizzle.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Super Admin Panel

Odvojeni panel na `/{locale}/admin` (nije povezan sa B2C `/app` ni B2B `/workshop`).

```bash
# u .env.local — kreira prvog super admina ako tabela nije prazna
ADMIN_BOOTSTRAP_EMAIL=admin@carcare.digital
ADMIN_BOOTSTRAP_PASSWORD=change-me-min-10-chars
```

Zatim: http://localhost:3000/sr/admin/login

Funkcije: dashboard, korisnici (plan/status/impersonate/reset/delete), servisi, vozila, billing/MRR, AI, komunikacije, CMS, podrška, audit log, sistem, 2FA.

Produkcijski Docker stack: vidi plan / `.env.production.example` (produkcija kasnije).

## NPM skripte

| Komanda | Opis |
|---------|------|
| `npm run dev` | Next.js development (Turbopack) |
| `npm run build` | Produkcijski build |
| `npm run start` | Pokreni produkcijski build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript provera |
| `npm run db:generate` | Generiši Drizzle migracije |
| `npm run db:migrate` | Primeni migracije |
| `npm run db:studio` | Drizzle Studio |
| `npm run docker:up` | Podigni Postgres + MinIO |
| `npm run docker:down` | Ugasi kontejnere |

### Opciono: app u Dockeru

```bash
docker compose --profile app up --build
```

## Environment promenljive

Vidi [`.env.example`](.env.example) za kompletan spisak.

Ključne grupe:

- **App** — `NEXT_PUBLIC_APP_URL`, locale
- **Database** — `DATABASE_URL`
- **Supabase Auth** — `NEXT_PUBLIC_SUPABASE_URL`, anon + service role keys
- **Storage** — `STORAGE_*` (endpoint, bucket, keys)

## Razvojni plan (kratko)

1. **Faza 0** — ovaj scaffold + auth wiring  
2. **Faza 1** — vozila, km, servisna istorija, dokumenti  
3. **Faza 2** — troškovi, reminderi, PDF export  
4. **Faza 3** — AI advisor  
5. **Faza 4** — Stripe pretplate  
6. **Faza 5** — scale / B2B

## Napomene

- Backend je **Next.js API** (ne FastAPI) radi jednog deployable monolita; FastAPI se može dodati kasnije ako zatreba odvojeni AI/ML servis.
- Auth stubovi su u `src/lib/auth/` — implementacija sledi posle Supabase projekta.
- Storage stub je S3-kompatibilan da lokalni MinIO i produkcijski R2/S3 dele isti interfejs.
- Ne commit-uj `.env.local` ni secret ključeve.

## Licenca

Privatni projekat — TBD.
