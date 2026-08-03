# Manual / crypto membership (time-boxed Premium & Pro)

Kada korisnik plati van Stripe-a (crypto, banka), admin aktivira plan na određeni broj meseci. Ako ne produži uplatu, nalog se automatski vraća na **Free**.

## Tok

1. Korisnik plati (npr. crypto „Platio sam“ → mail na office@).
2. Admin → **Users** → nalog → **Activate paid membership**
   - Plan: Premium ili Pro
   - Trajanje: 1–12 meseci (default 1)
   - Ako već ima aktivnu ručnu članarinu, period se **produžava** od trenutnog datuma isteka.
3. Cron (ili prvi pristup app-u) posle isteka → `plan = free`.

## Polja u bazi

| Kolona | Značenje |
|--------|----------|
| `users.plan` | `free` / `premium` / `pro` |
| `users.plan_expires_at` | Kraj ručne članarine (null = Stripe ili trajni override) |
| `users.plan_source` | `free` \| `manual` \| `stripe` |

## Automatsko vraćanje na Free

1. **Cron:** `GET/POST /api/cron/expire-plans` + `Authorization: Bearer $CRON_SECRET`
2. **Lazy:** entitlements/session čitaju *effective* plan — isteklo = free odmah, čak i pre cron-a

## Stripe

Aktivna Stripe pretplata postavlja `plan_source=stripe` i briše `plan_expires_at`.  
Ako Stripe otkaže, a korisnik još ima važeću **manual** članarinu, manual plan ostaje.

## Migracija (produkcija)

```bash
# na VPS / Postgres
psql "$DATABASE_URL" -f drizzle/0017_manual_plan_expiry.sql
```

Cron primer (crontab, jednom dnevno):

```bash
0 4 * * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://carcaredigital.com/api/cron/expire-plans
```
