# CarCare Digital billing

Provider-independent subscriptions with **Lemon Squeezy** and **FastSpring** adapters.

## Architecture

```
CarCare Digital (pricing /app/billing)
        │
        ▼
 Billing Service  (createCheckout / portal / webhooks)
        │
   ┌────┴────┐
   ▼         ▼
Lemon     FastSpring
adapter   adapter
   │         │
   ▼         ▼
subscriptions + billing_events  →  users.plan (entitlements)
```

- **Entitlements** (AI limits, vehicles, PDF, …) still read `users.plan` via `plan-catalog` / `entitlements.ts`.
- **Webhooks** are the source of truth — never activate plans from success URL redirects alone.
- **Crypto + manual membership** are unchanged and take precedence while active.

## Switch providers

```env
PAYMENT_PROVIDER=lemonsqueezy   # or fastspring
PAYMENT_MODE=test               # or production
```

No application code change is required. Checkout/portal use the active adapter.

## Webhook URLs

| Provider     | URL |
|-------------|-----|
| Lemon Squeezy | `https://YOUR_DOMAIN/api/webhooks/lemonsqueezy` |
| FastSpring    | `https://YOUR_DOMAIN/api/webhooks/fastspring` |
| Legacy Lemon alias | `https://YOUR_DOMAIN/api/lemon/webhook` → forwards to the path above |

### Signature verification

- **Lemon Squeezy:** HMAC-SHA256 hex of raw body vs `X-Signature` ([docs](https://docs.lemonsqueezy.com/help/webhooks)).
- **FastSpring:** HMAC-SHA256 of raw body, base64, vs `X-FS-Signature` ([message security](https://developer.fastspring.com/reference/message-security)).

Invalid signatures are rejected. Events are stored in `billing_events` with a unique `(provider, event_id)` for idempotency.

## Lemon Squeezy setup

1. Create store + subscription products/variants (Plus/Pro monthly & yearly; optional B2B).
2. API key + store ID in **Admin → Billing** or env (`LEMON_SQUEEZY_*`).
3. Webhook: URL above; select subscription lifecycle events; copy signing secret.
4. Pass custom data `user_id`, `plan`, `interval`, `tenant` (handled by checkout adapter).
5. Enable checkout with Admin toggle or `LEMON_SQUEEZY_CHECKOUT_ENABLED=true`.

## FastSpring setup

1. Create products/paths for Plus/Pro monthly & yearly.
2. API username/password (Basic auth) + storefront subdomain.
3. Webhook: Developer Tools → Webhooks → HMAC SHA256 secret; subscribe to:
   - `subscription.activated`
   - `subscription.charge.completed`
   - `subscription.canceled` / `subscription.deactivated`
   - `order.completed`
   - `return.created` (refunds)
4. Map product paths in env (`FASTSPRING_PREMIUM_MONTHLY_ID`, …).
5. Enable with `FASTSPRING_CHECKOUT_ENABLED=true`.
6. Checkout creates an API session and tags `user_id` / `plan` for webhook mapping.

## Internal subscription statuses

`inactive` · `pending` · `active` · `past_due` · `paused` · `canceled` · `expired` · `failed`

Provider statuses are mapped in `providers/status.ts`. Access is kept while `active` (including `cancel_at_period_end` until `current_period_end`).

## Database

Migration `drizzle/0025_billing_subscriptions.sql`:

- `subscriptions` — provider-agnostic sub records
- `billing_events` — idempotent webhook audit

Apply with your usual migrate script on the VPS.

## Admin

**Admin → Billing** shows:

- Active `PAYMENT_PROVIDER` / `PAYMENT_MODE`
- Subscription totals and per-provider breakdown (from `subscriptions`)
- Lemon Squeezy config form
- Plan catalog (display prices / entitlements)
- Crypto wallets

## Testing checklist

For each provider:

- [ ] Checkout creates a session/URL
- [ ] Webhook with valid signature activates Plus/Pro
- [ ] Duplicate webhook does not double-apply
- [ ] Renewal / charge completed keeps active
- [ ] Cancel → `cancel_at_period_end` / canceled mapping
- [ ] Expire / deactivate → Free entitlements
- [ ] Payment failed → `past_due`
- [ ] Invalid signature → 400
- [ ] Switch `PAYMENT_PROVIDER` and repeat smoke checkout

## Production safety

- Do not commit secrets.
- Use HTTPS webhook endpoints.
- Set `PAYMENT_MODE=production` only with live keys.
- Keep checkout disabled until products + webhooks are verified.
- Crypto/manual paths remain available as fallback.

## Remaining manual configuration

Neither provider is live until you:

1. Finish Lemon/FastSpring dashboard onboarding and product IDs.
2. Register webhooks with signing secrets.
3. Set env / Admin config and enable checkout.
4. Run migration `0025_billing_subscriptions.sql`.
