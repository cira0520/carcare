# Manual / NOWPayments membership (time-boxed Plus & Pro)

Kartice idu preko Lemon Squeezy / FastSpring. Crypto ide preko **NOWPayments** (invoice + IPN). Admin i dalje može ručno da aktivira plan (banka / izuzeci).

## NOWPayments tok

1. Korisnik na `/app/billing` bira plan + period → **Pay with crypto**.
2. Server kreira NOWPayments invoice (`order_id = cc:{userId}:{plan}:{interval}`).
3. Korisnik plaća na NOWPayments stranici.
4. IPN na `/api/webhooks/nowpayments` (status `finished` ili `confirmed`) aktivira plan:
   - `plan_source = nowpayments`
   - `plan_expires_at` = +1 mesec (monthly) ili +12 meseci (yearly)
5. Cron / lazy expiry vraća nalog na Free kad istekne.

## Ručni override (admin)

1. Admin → **Users** → nalog → **Activate paid membership**
2. Plan + trajanje 1–12 meseci; produžava se ako već postoji aktivna time-boxed članarina.

## Polja u bazi

| Kolona | Značenje |
|--------|----------|
| `users.plan` | `free` / `premium` / `pro` |
| `users.plan_expires_at` | Kraj time-boxed članarine (null za card pretplate) |
| `users.plan_source` | `free` \| `manual` \| `nowpayments` \| `lemon` / provider id |

## Automatsko vraćanje na Free

1. **Cron:** `GET/POST /api/cron/expire-plans` + `Authorization: Bearer $CRON_SECRET`
2. **Lazy:** entitlements čitaju *effective* plan — isteklo = free odmah

## Env

```env
NOWPAYMENTS_ENABLED=true
NOWPAYMENTS_API_KEY=...
NOWPAYMENTS_IPN_SECRET=...
NOWPAYMENTS_PAY_CURRENCY=usdttrc20   # optional
```

IPN URL u NOWPayments dashboardu: `https://YOUR_DOMAIN/api/webhooks/nowpayments`
