# Production checklist — CarCare Digital

End-to-end checks before calling production “correct”.  
Live site: https://carcaredigital.com

## 0. Deploy (VPS)

```bash
cd /opt/carcare
git fetch origin
git checkout main
git reset --hard origin/main

python3 -c "import json; json.load(open('src/messages/en.json')); json.load(open('src/messages/sr.json')); json.load(open('src/messages/de.json')); print('JSON OK')"

# Android APK (optional but recommended)
mkdir -p data/apk
# cp /path/to/CarCare.apk data/apk/carcare.apk

chmod +x scripts/migrate-with-psql.sh
./scripts/migrate-with-psql.sh

docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
curl -sS 'https://carcaredigital.com/api/health?ready=1'
# APK (after you place the file):
curl -sI 'https://carcaredigital.com/apk/carcare.apk' | head -5
```

Confirm in `.env.production`: `CRON_SECRET`, database, MinIO, domain/ACME, optional Stripe / Ollama.  
`NEXT_PUBLIC_APK_DOWNLOAD_URL=/apk/carcare.apk` (default) — dashboard and landing show **Download APK**.

### Object storage (security)

MinIO bucket must stay **private** (no anonymous download). Public photos go through `/media/vehicles|partners/...`; private PDFs through authenticated `/api/files/...`. After pull, recreate `minio-init` + `caddy` so anonymous access is cleared and `/files/*` proxy is gone:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d minio-init caddy
# Optional explicit revoke if bucket was previously public:
docker compose -f docker-compose.prod.yml --env-file .env.production run --rm minio-init \
  /bin/sh -c 'mc alias set local http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD"; mc anonymous set none local/${STORAGE_BUCKET:-carcare-digital}'
```

### Site analytics (Umami)

Dashboard: **`https://carcaredigital.com/umami`**.

```bash
chmod +x scripts/setup-umami.sh scripts/ensure-umami-db.sh
./scripts/setup-umami.sh .env.production
```

Then: login `admin` / `umami` → change password → create website → set `NEXT_PUBLIC_UMAMI_WEBSITE_ID` → `docker compose … up -d --build web`.

If **Add website** shows *Unexpected end of JSON input*, run `./scripts/create-umami-website.sh .env.production` instead (see `docs/ANALYTICS.md`).

See `docs/ANALYTICS.md` for troubleshooting.

### Host crontab (daily)

```bash
# Expire manual Plus/Pro → Free
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  https://carcaredigital.com/api/cron/expire-plans

# Maintenance reminders (email / WhatsApp / Viber / Web Push)
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  https://carcaredigital.com/api/cron/maintenance-reminders
# Web Push uses the same job — see docs/WEB_PUSH.md

# Workshop communications (if used)
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  https://carcaredigital.com/api/cron/communications
```

### Backups (DB + full site)

See **`docs/BACKUP.md`**.

```bash
# Ensure Postgres dump container is up (daily 03:00 by default)
docker compose -f docker-compose.prod.yml --env-file .env.production up -d backup

# Full site snapshot (DB + .env + MinIO + data/) — add to host crontab
chmod +x scripts/backup-site.sh
./scripts/backup-site.sh
# crontab: 30 3 * * * cd /opt/carcare && ./scripts/backup-site.sh >> /var/log/carcare-backup.log 2>&1
```

---

## 1. Smoke path (must pass)

| # | Check | Expected |
|---|--------|----------|
| 1 | `GET /api/health` and `?ready=1` | `"status":"ok"` |
| 2 | Register → `/[locale]/app` → logout → login | Session works (`cc_session`) |
| 3 | Free: add 1 vehicle; try 2nd | Second blocked |
| 4 | Service + document upload + expense | Saved on vehicle |
| 5 | Publish passport → open `/p/{token}` logged out | Public page works |
| 6 | Unpublish passport | Public URL 404 |
| 7 | Create / edit reminder | Persists |
| 8 | AI assistant | Answer, or clear error / Free quota |
| 9 | Billing page | Plan + usage; Stripe “coming soon” unless enabled |
| 10 | PDF export | Free locked; Plus+ works |
| 11 | Admin: activate manual Plus/Pro for N months | User shows paid-until / `plan_expires_at` |
| 12 | Workshop onboarding + public `/s/{slug}` | Public workshop page |
| 13 | Landing `/en`, `/sr`, `/de` | Free / Plus €5.99 / Pro €14.99 / Business €49.99 / Enterprise contact; DE header one line |

---

## 2. Locales & chrome

- [ ] Language switcher **EN | SR | DE** readable (active pill contrast)
- [ ] Theme toggle (sun/moon) works on landing and in app
- [ ] `/de` loads full German copy; no JSON build errors

---

## 3. Billing / membership

See also `docs/PLANS.md`, `docs/MANUAL_MEMBERSHIP.md`.

- [ ] Free / Plus / Pro / Business catalog matches landing
- [ ] Entitlements: vehicles, AI quota, storage, PDF
- [ ] Manual membership activate + cron expiry to Free
- [ ] Stripe: only go live after Price IDs + webhook; then `STRIPE_CHECKOUT_ENABLED=true`
- [ ] Crypto “I paid”: mailto works on main; server email to office@ needs PR #13

---

## 4. Known unfinished (do not sell as live)

| Item | Status |
|------|--------|
| Receipt OCR | Stub (`api/v1/receipts/scan`) |
| WhatsApp / Viber / SMS / Push | Log stubs |
| VIN / CarVertical / AI valuation / sale PDF | Roadmap in `docs/PLANS.md` |
| Marketplace | Draft PRs #9–#11 (renumber migration past `0017` before merge) |
| RAG microservice | Draft PR #8 |
| Store badges polish | Draft PR #12 — set real Play/App Store URLs |

---

## 5. Suggested merge order (open drafts)

1. **#17** — German + theme/lang switchers *(merge to main first)*
2. **#14** — QA smoke (HTTP + Playwright) — run after every deploy
3. **#13** — Crypto paid notify → email
4. **#10** — Auth hardening (inactive / soft-deleted users)
5. Stripe go-live when ready
6. Marketplace stack **#9 → #10 → #11** (fix migration clash)
7. **#12** — Store badges when listings exist

---

## 6. Quick post-deploy greps

```bash
# Plans live on SR
curl -sL https://carcaredigital.com/sr | grep -oE 'Plus|4\.99|Najpopularniji|Pro|Business' | sort | uniq -c

# German locale up
curl -sL -o /dev/null -w '%{http_code}\n' https://carcaredigital.com/de

# Health
curl -sS 'https://carcaredigital.com/api/health?ready=1'
```
