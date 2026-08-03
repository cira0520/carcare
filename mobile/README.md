# CarCare Digital — Mobile (React Native / Expo)

Android & iOS app for drivers: vehicles, services, receipt scan, QR passport, AI assistant.

## Prerequisites

1. Run the Next.js API locally (`npm run dev` in repo root) on port **3000**.
2. Node 20+, Expo Go (or Android Studio / Xcode).

## Setup

```bash
cd mobile
npm install
```

Optional API URL (defaults: iOS `localhost:3000`, Android emulator `10.0.2.2:3000`):

```bash
# .env or shell
EXPO_PUBLIC_API_URL=http://192.168.x.x:3000
```

Physical device: use your machine’s LAN IP and ensure the firewall allows port 3000.

## Run

```bash
npm start
# then press a (Android) or i (iOS simulator)
# or scan QR with Expo Go
```

## Design

Dark blue automotive UI aligned with the web app (`#070A10` canvas, `#3B82F6` accent, glass-like cards, gradient primary buttons).

## Features

| Screen | What it does |
|--------|----------------|
| Login | Sign in / register + **Try interactive demo** |
| Garage | Vehicle list + **Add vehicle** |
| Costs | Expenses list + add (`/api/v1/expenses`) |
| Reminders | Service reminders (`/api/v1/reminders`) |
| Vehicle detail | History + service / passport / AI / expense / reminder shortcuts |
| Add service | `POST /api/v1/vehicles/:id/services` |
| Scan | Camera / library → OCR draft → prefilled service form |
| QR passport | Enable + show QR / share public link |
| AI assistant | Chat via `/api/v1/vehicles/:id/advisor` |
| Profile | Plan, billing web link, **APK download** |
| Auth | Bearer token via SecureStore (`/api/v1/auth/*`) |

## Android APK (production)

```bash
cd mobile
npm run build:apk   # EAS preview → APK
# copy artifact to VPS:
#   /opt/carcare/data/apk/carcare.apk
# served at https://carcaredigital.com/apk/carcare.apk
```

## Auth

Mobile uses `Authorization: Bearer <token>` (same session table as web `cc_session`). Login/register return a token stored in Expo SecureStore.

**Demo mode:** “Try interactive demo” stores a local `demo` token and loads sample vehicles/services/AI without calling the API. Nothing is persisted server-side.
