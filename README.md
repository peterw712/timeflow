# Timeflow PWA

Timeflow is a progressive web app for tracking time spent on named activities with a strict single-running-timer model, Firebase Authentication, and Firestore cloud sync.

## Firebase setup

1. Create a Firebase project.
2. In Firebase Console:
   - Enable **Authentication** providers:
     - Google
     - Email/Password
   - Create a **Firestore Database** (production or test mode).
3. Copy `.env.example` to `.env` and fill in Firebase web app credentials.
4. Deploy Firestore rules from `firestore.rules` (or paste rules into Firebase Console).

Example:

```bash
cp .env.example .env
```

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Test

```bash
npm run test
```

## How to use

- Sign in with Google or email/password.
- Use **Forgot password** on the sign-in screen to send a reset email.
- Go to **Today** to add activities and start/pause/stop/restart timers.
- Only one timer can run at once; starting another activity auto-stops the previous one.
- Use **Manual Add** on an activity to enter exact start/end times for a date/time range.
- Go to **Entries** to edit or delete past entries. Overlapping entries are blocked.
- Go to **Analytics** for Daily/Weekly/Monthly/Yearly charts and lists.
- In **Settings**, export/import data as readable JSON, clear cloud data, and sign out.
- On first sign-in, the app can import existing local IndexedDB data into cloud storage.

## Data model

- `Activity`: name, optional color, ordering metadata.
- `TimeEntry`: start/end timestamps, linked activity, source (`timer` or `manual`).
- `Meta`: running/paused pointers, migration flags, and app settings.

## Storage

- Primary storage: Firestore per user:
  - `users/{uid}/activities/{activityId}`
  - `users/{uid}/entries/{entryId}`
  - `users/{uid}/meta/app`
- Local IndexedDB is only used for one-time migration/import prompts from older local-only data.
