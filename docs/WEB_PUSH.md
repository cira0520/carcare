# Web Push notifications (CarCare Digital)

Browser **Web Push** via the Push API + Service Worker + VAPID.  
Does **not** depend on WhatsApp or Viber. Workshop OneSignal/FCM stubs remain separate.

## Architecture

```
App (Enable notifications)
  → Notification.requestPermission()
  → service worker /sw.js
  → PushSubscription
  → POST /api/v1/push/subscribe (authenticated)
  → push_subscriptions table
  → web-push + VAPID → user device(s)
```

Multiple devices per user are supported (unique `endpoint`).

## Environment variables

```env
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:office@carcaredigital.com
```

Generate keys (never commit the private key):

```bash
npx web-push generate-vapid-keys
```

Add them to `.env.production` on the VPS, then rebuild/restart `web`.

Only `VAPID_PUBLIC_KEY` is sent to the browser (`GET /api/v1/push/status`).

## Database

Migration: `drizzle/0026_web_push.sql`

- `push_subscriptions` — per-device endpoints
- `user_notifications` — in-app notification center
- `notification_dedupe` — duplicate prevention for automatic reminders
- `users.notify_push`, `users.push_preferences`
- `maintenance_reminders.notify_push`

Apply on production (non-destructive):

```bash
cd /opt/carcare
# ensure migration SQL is applied via your usual drizzle migrate / psql path
psql "$DATABASE_URL" -f drizzle/0026_web_push.sql
```

## User flows

1. Log in → banner **Enable notifications** (no auto prompt)
2. User clicks enable → browser permission → subscription stored
3. Header bell shows unread count → notification center
4. Settings: `/app/notifications`

## Automatic reminders

Existing cron already processes maintenance reminders:

```bash
curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" \
  https://carcaredigital.com/api/cron/maintenance-reminders
```

When due, CarCare sends **Web Push** (with in-app row + dedupe milestones) **and** continues email/WhatsApp/Viber as before.

## Admin

**Admin → Notifications** (`comms:read` / `comms:write`)

- Stats: users, push subscriptions, delivered
- Send to: test (admin email user), specific user, free/paid/all push users
- Mass send (>25) requires confirmation

## Service worker & PWA

- SW: `/public/sw.js` (registered from the app shell)
- Manifest: `/public/manifest.webmanifest`
- Icons: `/public/icons/icon-192.png`, `icon-512.png`, `badge-72.png`

## Browser support

| Client | Notes |
|--------|--------|
| Android Chrome / Edge | Full support |
| Desktop Chrome / Edge / Firefox | Full support |
| iOS Safari | Web Push only for **installed** Home Screen PWA (iOS 16.4+) |
| Unsupported | UI shows a clear message; no permission spam |

## Local test

1. Set VAPID keys in `.env.local`
2. `npm run dev` over **HTTPS** or `localhost`
3. Log in → Enable notifications
4. `/app/notifications` → Send test notification
5. Or `POST /api/v1/push/test` while authenticated

## Troubleshooting

| Symptom | Check |
|---------|--------|
| Prompt never appears | VAPID env missing; `GET /api/v1/push/status` → `configured: false` |
| Permission denied | Browser site settings → Notifications |
| Subscribe 503 | Keys not loaded in container env |
| No popup when tab closed | SW registered? Chrome DevTools → Application → Service Workers |
| iPhone silent | Install to Home Screen first, then enable |
| Expired endpoint | 404/410 responses deactivate the subscription automatically |

## Security

- Subscribe/unsubscribe require session (or Bearer for mobile API)
- User id always from session — never from client body
- Notification URLs must be same-origin relative paths
- Title/body sanitized; admin mass-send rate-limited + confirmed
- Private VAPID key stays server-side only
