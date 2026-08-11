# CarCare Digital — QA smoke & E2E

Cilj: proveriti **ceo proizvod** bez regresija — od logovanja do pasoša, remindera i billing-a.

## Strategija (tri nivoa)

| Nivo | Šta pokriva | Kada |
|------|-------------|------|
| **1. HTTP smoke** (`scripts/smoke-http.sh`) | Health, landing, login/register, app guard, bad passport 404, API login reject | Posle **svakog** deploy-a (~30 s) |
| **2. Playwright E2E** (`e2e/`) | Register, neuspešan login, logout, dupli email, vozilo+foto, servis, pasoš (javni `/p/…`), reminder, billing/assistant load | Staging / pre release |
| **3. Ručni checklist** (dole) | Dokumenti, AI odgovori, Stripe, crypto mail, workshop, mobile Expo | Pre većeg release-a |

Automatski testovi hvataju “app se srušio / auth broken / ruta 500”. Ručno ostaje ono što zavisi od spoljnih servisa (Stripe live, Resend, AI key, store build).

```mermaid
flowchart LR
  A[Deploy] --> B[HTTP smoke]
  B --> C[Playwright auth+garage]
  C --> D[Ručno: foto/dokument/AI/Stripe/crypto]
  D --> E[Mobile smoke]
```

---

## 1) HTTP smoke (VPS / lokal)

```bash
chmod +x scripts/smoke-http.sh
BASE_URL=https://carcaredigital.com npm run test:smoke:http
# ili
BASE_URL=http://127.0.0.1:3000 npm run test:smoke:http
```

---

## 2) Playwright E2E

Preduslov: `cp .env.example .env.local` (PGlite), jednom: `npx playwright install chromium`.

```bash
npm run test:e2e                  # diže `next dev` na :3000 ako nije up

# samo auth (brže; na staging/prod uz oprez — ne pravi garage naloge na prod)
PLAYWRIGHT_BASE_URL=https://staging.example.com npm run test:e2e:smoke
```

> App koristi `output: "standalone"`, pa lokalni E2E koristi `next dev` (ne `next start`).  
> PGlite mora biti u `serverExternalPackages` (već u `next.config.ts`).

| Fajl | Pokrivenost |
|------|-------------|
| `e2e/auth.spec.ts` | Health, failed login, guard, register→logout→login, dupli email |
| `e2e/garage.spec.ts` | Vozilo + foto → servis → publish passport → javni `/p/` → reminder → billing/assistant |

Locale: `PLAYWRIGHT_LOCALE=en` (default) ili `sr`.

---

## 3) Ručni checklist (kompletan sklop)

Koristi svež nalog na `/{locale}/…` (`en` ili `sr`).

### Auth
- [ ] Register → `/app`
- [ ] Logout → `/app` → login
- [ ] Login uspeh
- [ ] Pogrešan email/lozinka → alert
- [ ] Dupli email → greška

### Vozilo
- [ ] Dodaj vozilo (marka/model/**engine**/godina/km)
- [ ] Upload slike → vidi se na detail
- [ ] Edit → sačuvano
- [ ] Free: drugo vozilo → limit

### Dosije / servisna knjiga
- [ ] Novi servis → timeline
- [ ] Edit servisa
- [ ] Upload dokumenta (račun)
- [ ] Pregled / brisanje
- [ ] Expense (opciono)

### Pasoš
- [ ] Publish → public URL + QR
- [ ] `/p/{token}` **odjavljen** → marka/km/servisi
- [ ] Unpublish → 404
- [ ] Regenerate → stari link ne radi

### Reminders
- [ ] Kreiraj (datum / km / kanali)
- [ ] Edit + lista statusa

### AI
- [ ] `/app/assistant` bez 500
- [ ] Pitanje (ako key postoji) → odgovor
- [ ] Bez key → jasna greška
- [ ] Free quota → upgrade poruka

### Billing
- [ ] Plan + usage
- [ ] Stripe test kartica (ako live)
- [ ] Crypto NOWPayments checkout → IPN activates plan
- [ ] PDF: free lock / premium radi

### Workshop
- [ ] Onboarding + dashboard smoke
- [ ] Public `/s/{slug}`

### Mobile (Expo)
- [ ] Login API, vozila, servis, passport share, demo mode

### Ops
- [ ] `GET /api/health?ready=1`
- [ ] Cron reminders + `CRON_SECRET` (staging)

---

## Preporučeni redosled posle deploy-a

1. `npm run test:smoke:http`
2. Staging: `npm run test:e2e` **ili** ručno: auth + 1 vozilo + pasoš
3. Ručno: dokument, crypto notify, AI
4. Mobile na uređaju

## Napomene

- Demo `/demo` **nije** produkcijski auth.
- Marketplace nije na `main` dok se feature PR-ovi ne merge-uju — dodaj ručne checkove iz marketplace PR-a kad uđe.
- Crypto email: `RESEND_API_KEY` + verifikovan domen.
- Ne pokreći full garage E2E na produkciji bez potrebe (pravi test naloge).
