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

## Features

| Screen | What it does |
|--------|----------------|
| Vehicles | List garage from `GET /api/v1/vehicles` |
| Vehicle detail | History + shortcuts |
| Add service | `POST /api/v1/vehicles/:id/services` |
| Scan | Camera / library → stub OCR → prefilled service form |
| QR passport | Enable + show QR / share public link |
| AI assistant | Chat via `/api/v1/vehicles/:id/advisor` |
| Auth | Bearer token via SecureStore (`/api/v1/auth/*`) |

## Auth

Mobile uses `Authorization: Bearer <token>` (same session table as web `cc_session`). Login/register return a token stored in Expo SecureStore.
