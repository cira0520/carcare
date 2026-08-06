# CarCare Digital plan model

Customer-facing plans are based on **who uses the product**, not only on a
feature count.

| Audience | Plan | Monthly | Annual |
|---|---|---:|---:|
| Trial / occasional driver | Free | €0 | — |
| Most private drivers | Plus | €4.99 | €49.99 |
| Enthusiasts / families | Pro | €9.99 | €99.99 |
| Workshops, dealers, rental, fleets | Business | from €29.99 | custom |

## Compatibility

The database and Lemon Squeezy compatibility key for **Plus** remains `premium`.
Existing subscribers therefore keep their plan and entitlements without a data
migration. Only the customer-facing name changed.

## Enforced today

- vehicle limits: Free 1, Plus 3, Pro practical unlimited (999 abuse ceiling)
- AI monthly limits: 10 / 300 / 1000
- AI history / advanced context
- document storage: 100 MB / 5 GB / 20 GB
- PDF reports: Plus and Pro
- Business team-seat and AI limits

Reminders and public passport sharing exist, but are currently available to all
plans. Service-history limits are not yet enforced.

## Add-ons / roadmap (do not sell as active yet)

- Premium VIN report
- AI vehicle valuation
- CarVertical integration
- dedicated vehicle-sale PDF
- featured marketplace listing
- real receipt OCR (the current scan endpoint is a stub)

## Lemon Squeezy setup

Create subscription variants in Lemon Squeezy:

```env
LEMON_SQUEEZY_API_KEY=
LEMON_SQUEEZY_WEBHOOK_SECRET=
LEMON_SQUEEZY_STORE_ID=
LEMON_SQUEEZY_VARIANT_PREMIUM=          # Plus €4.99/month
LEMON_SQUEEZY_VARIANT_PREMIUM_YEARLY=   # Plus yearly
LEMON_SQUEEZY_VARIANT_PRO=              # Pro €9.99/month
LEMON_SQUEEZY_VARIANT_PRO_YEARLY=       # Pro yearly
# Webhook URL: https://YOUR_DOMAIN/api/lemon/webhook
```

They can also be entered in **Admin → Billing → Lemon Squeezy**. Lemon webhooks map
both monthly and yearly variant IDs back to the same Plus/Pro entitlements.

