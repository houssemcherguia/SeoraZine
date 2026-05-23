# Seozan — Complete Deployment Guide
## Project: global-ai-platforms

---

## 🔑 Credential Summary

| Item                  | Value |
|-----------------------|-------|
| Firebase Project ID   | `global-ai-platforms` |
| Firebase App ID       | `1:996063174842:web:3aa3df65233a8aee5b6283` |
| Firebase API Key      | `AIzaSyCPiTv6nXr39Ctx6zN_5IfZ4DL2d8weDaM` |
| Measurement ID        | `G-KHE93GM2MM` |
| VAPID Key             | `Lzg1hKE9GgIK9SglZDJg-3D51x6v03tWTz5AetQ091c` |
| Admin Key ID          | `dc1bf7a9e7a04123efbad5b0d9e6c89f3fe0c885` |
| Sender ID             | `996063174842` |
| Supabase URL          | `https://ggmzonqlohbypgyubmif.supabase.co` |
| Supabase Anon Key     | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…anon…U-A18in85GkGs` ✓ |
| Supabase Service Role | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…service_role…RBLoO6Ro7k94` ✓ |
| AdSense Publisher     | `ca-pub-2160449247044589` |
| AdSense Account       | `cherguiahoussem1954@gmail.com` |
| Analytics (open-source) | Umami — set `NEXT_PUBLIC_UMAMI_WEBSITE_ID` |
| Push (open-source)    | ntfy — set `NTFY_SERVER_URL` + `NTFY_TOPIC` |
| Translation (open-source) | LibreTranslate + Claude AI — set `ANTHROPIC_API_KEY` |

---

## STEP 1 — Firebase Console Setup

Go to: https://console.firebase.google.com/project/global-ai-platforms

### Enable Authentication
1. Build → Authentication → Get started
2. Sign-in method → **Anonymous** → Enable → Save

### Enable Firestore
1. Build → Firestore Database → Create database
2. Mode: **Production mode** → Region: `europe-west3` (or `us-central1`)
3. After created → Rules tab → paste `firestore.rules` content → Publish

### Enable Realtime Database
1. Build → Realtime Database → Create database
2. Region: `us-central1` → Start in **locked mode**
3. Rules tab → paste `database.rules.json` content → Publish

### Enable Cloud Messaging
Already configured with VAPID key `Lzg1hKE9GgIK9SglZDJg-3D51x6v03tWTz5AetQ091c`

### Enable Analytics
Automatically enabled via `measurementId: G-KHE93GM2MM`

---

## STEP 2 — Supabase Setup

Go to: https://supabase.com/dashboard/project/ggmzonqlohbypgyubmif

### Get Your Anon Key
Settings → API → **anon public** → Copy key

### Run Schema
SQL Editor → New query → paste `supabase/schema.sql` → Run

### Deploy Edge Function
```bash
npm install -g supabase
supabase login
supabase functions deploy score-submit --project-ref ggmzonqlohbypgyubmif
```

### Get Service Role Key (for Edge Functions)
Settings → API → **service_role** → Copy → keep secret

---

## STEP 3 — Vercel Deployment

```bash
# Install CLI
npm i -g vercel

# Login
vercel login

# From project root
vercel

# Set environment variables in Vercel Dashboard:
# Project Settings → Environment Variables → Add:
```

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `AIzaSyCPiTv6nXr39Ctx6zN_5IfZ4DL2d8weDaM` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `global-ai-platforms` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `1:996063174842:web:3aa3df65233a8aee5b6283` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `global-ai-platforms.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `global-ai-platforms.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `996063174842` |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | `G-KHE93GM2MM` |
| `NEXT_PUBLIC_FIREBASE_VAPID_KEY` | `Lzg1hKE9GgIK9SglZDJg-3D51x6v03tWTz5AetQ091c` |
| `FIREBASE_CLIENT_EMAIL` | `firebase-adminsdk-fbsvc@global-ai-platforms.iam.gserviceaccount.com` |
| `FIREBASE_PRIVATE_KEY` | *(paste full private key from .env.local)* |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://ggmzonqlohbypgyubmif.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdnbXpvbnFsb2hieXBneXVibWlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzOTE2MzAsImV4cCI6MjA5NDk2NzYzMH0.U-A18in85GkGs-ADEFdOx7eZ2dAKyCLfeCutDu9ay5A` |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdnbXpvbnFsb2hieXBneXVibWlmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTM5MTYzMCwiZXhwIjoyMDk0OTY3NjMwfQ.RBLoO6Ro7k94CD73S42xMvgkOcU9nEkFQSToQlU86tU` *(server-only)* |
| `ANTHROPIC_API_KEY` | *(your Anthropic key — enables AI analytics, push, translation)* |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | *(from Umami dashboard after deploy)* |
| `NEXT_PUBLIC_UMAMI_URL` | *(your Umami instance, e.g. https://analytics.your-domain.com)* |
| `NTFY_SERVER_URL` | `https://ntfy.sh` *(or your self-hosted ntfy)* |
| `NTFY_TOPIC` | `seozan-push` |
| `LIBRETRANSLATE_URL` | `https://libretranslate.com` *(or self-hosted)* |
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` | `ca-pub-2160449247044589` |
| `NEXT_PUBLIC_ENABLE_ADSENSE` | `true` |
| `NEXT_PUBLIC_ENABLE_ANALYTICS` | `true` |
| `NEXT_PUBLIC_ENABLE_PUSH_NOTIFICATIONS` | `true` |

```bash
# Deploy to production
vercel --prod
```

Live URL: `https://seozan.vercel.app` → then add custom domain

---

## STEP 4 — Firebase Hosting Deployment

```bash
# Install Firebase CLI
npm i -g firebase-tools

# Login
firebase login

# Select project
firebase use global-ai-platforms

# Deploy security rules
firebase deploy --only firestore:rules,database

# Build static export
cd apps/web
EXPORT_MODE=static npm run build
cd ../..

# Deploy to hosting
firebase deploy --only hosting
```

Live URL: `https://global-ai-platforms.web.app`

---

## STEP 5 — GitHub Actions Auto-Deploy

Add these secrets in GitHub → Settings → Secrets and variables → Actions:

| Secret | How to get |
|--------|-----------|
| `VERCEL_TOKEN` | vercel.com/account/tokens |
| `VERCEL_ORG_ID` | run `vercel env pull` |
| `VERCEL_PROJECT_ID` | run `vercel env pull` |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Firebase Console → Project Settings → Service Accounts → Generate new private key → paste entire JSON |
| `SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API |

Push to `main` → auto-deploys to both Vercel + Firebase simultaneously.

---

## STEP 6 — AdSense Activation

1. Login to https://adsense.google.com (cherguiahoussem1954@gmail.com)
2. Sites → Add site → `global-ai-platforms.web.app`
3. Copy the AdSense verification meta tag → already placed in `layout.tsx`
4. Wait for approval (24–72 hours)
5. After approval → Ads → By ad unit → Create units
6. Copy slot IDs → update `DEFAULT_SLOTS` in `src/components/AdBanner.tsx`

---

## STEP 7 — Local Development

```bash
git clone https://github.com/your-username/seozan
cd seozan
cp .env.example .env.local
# The .env.local in the ZIP already has all keys filled in

npm install
npm run dev
# Open http://localhost:3000
```

---

## STEP 8 — Google Play (TWA)

```bash
cd twa
npm install -g @bubblewrap/cli
bubblewrap init --manifest=https://global-ai-platforms.web.app/manifest.json
bubblewrap build
# Upload app-release-signed.aab to Google Play Console
```

After signing, get SHA256 fingerprint and update:
`apps/web/public/.well-known/assetlinks.json`
