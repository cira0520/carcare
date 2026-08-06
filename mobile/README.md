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

## Admin login (mobile)

On the login screen, switch **User login** → **Admin login**. Same credentials as the web admin panel. If 2FA is enabled, enter the authenticator code on the next screen. The full admin UI loads in a WebView (users, billing, analytics, support, etc.).

Requires the web API with `/api/v1/admin/*` routes deployed (`git pull` + rebuild `web` on VPS).

## Android APK (production)

```bash
cd mobile
npm run build:apk   # EAS preview → APK
# copy artifact to VPS:
#   /opt/carcare/data/apk/carcare.apk
# served at https://carcaredigital.com/apk/carcare.apk
```

## Google Play submit (Windows)

`eas` is not on PATH unless installed globally. From the `mobile` folder use **npx** or npm scripts:

```bash
cd mobile
npm install
npx eas-cli login
```

**Submit the latest EAS production build** (after `npm run build:aab` finishes on Expo):

```bash
npx eas-cli submit --platform android --profile production
```

**Submit a local `.aab` file** (replace the path with your real file):

```bash
npx eas-cli submit --platform android --profile production --path "D:\CarCare Digital\mobile\my-app.aab"
```

Or via npm (same as above):

```bash
npm run submit:aab
npm run submit:aab:file -- "D:\CarCare Digital\mobile\my-app.aab"
```

First Play Console submit may ask for a Google Service Account JSON key — follow the Expo prompts or set `EXPO_ANDROID_SERVICE_ACCOUNT_KEY_PATH` in EAS.

## Auth

Mobile uses `Authorization: Bearer <token>` (same session table as web `cc_session`). Login/register return a token stored in Expo SecureStore.

**Demo mode:** “Try interactive demo” stores a local `demo` token and loads sample vehicles/services/AI without calling the API. Nothing is persisted server-side.
