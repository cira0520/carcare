# Billing dual-provider test plan

## Switch matrix

| PAYMENT_PROVIDER | Expected adapter |
|------------------|------------------|
| `lemonsqueezy`   | Lemon checkout + `/api/webhooks/lemonsqueezy` |
| `fastspring`     | FastSpring session + `/api/webhooks/fastspring` |

## Shared

1. Success URL alone must **not** set `users.plan`.
2. Valid webhook must set `subscriptions` + `users.plan`.
3. Replay same `event_id` → `billing_events` duplicate, no entitlement flip-flop.
4. Manual membership still wins while unexpired.

## Lemon Squeezy

- Create checkout with Plus monthly / yearly / Pro.
- Fire signed `subscription_created` / `subscription_payment_success`.
- Fire `subscription_cancelled` / `subscription_expired`.
- Fire `subscription_payment_failed` → past_due.
- Bad `X-Signature` → 400.

## FastSpring

- Create session checkout; confirm tags include `user_id`.
- Deliver envelope with `events[]` (`subscription.activated`, `subscription.charge.completed`).
- `subscription.canceled` / `subscription.deactivated`.
- `return.created` refund mapping.
- Bad `X-FS-Signature` → 400.
