# Seozan — Supabase Deployment Guide
## الإعداد الكامل — Supabase كأداة أساسية (Primary Backend)

**Project:** `ggmzonqlohbypgyubmif`  
**URL:** `https://ggmzonqlohbypgyubmif.supabase.co`  
**Version:** 1.2.1

---

## Architecture Overview

```
Browser / Mobile
     │
     ▼
Next.js 15 (Vercel / Firebase Hosting)
     │
     ├── /api/scores       → supabaseAdmin.ts → PostgreSQL
     ├── /api/leaderboard  → supabaseAdmin.ts → PostgreSQL VIEW
     ├── /api/health       → supabaseAdmin.ts → pg ping
     ├── /api/push         → ai-push.ts → ntfy.sh
     └── /api/notify       → ai-push.ts (Claude AI) → ntfy.sh
          │
          ▼
     Supabase Platform
     ├── PostgreSQL 15          ← Primary database
     ├── Edge Functions         ← Serverless Deno runtime
     │   ├── score-submit       ← Score ingestion
     │   ├── leaderboard        ← Read leaderboard (CDN cached)
     │   ├── platform-stats     ← Admin metrics
     │   └── ai-notify          ← Claude AI push (edge)
     ├── Row Level Security     ← Data protection
     ├── Realtime               ← Live leaderboard updates
     └── Storage                ← Static assets (optional)
```

---

## Step 1 — Install Supabase CLI

```bash
npm install -g supabase
supabase login
```

---

## Step 2 — Link your project

```bash
cd /path/to/seozan
supabase link --project-ref ggmzonqlohbypgyubmif
```

Enter your **Database Password** when prompted (from Supabase dashboard → Settings → Database).

---

## Step 3 — Push the database schema

```bash
# Push schema to production Supabase
supabase db push

# OR paste schema.sql directly in Supabase SQL Editor:
# https://supabase.com/dashboard/project/ggmzonqlohbypgyubmif/sql/new
```

This creates:
- `games` table (seeded with 10 games)
- `scores` table (global leaderboard)
- `players` table (profiles)
- `achievements` table
- `analytics_events` table
- `top_scores_per_game` VIEW
- `get_leaderboard()`, `get_weekly_top()`, `get_platform_stats()` functions
- All RLS policies

---

## Step 4 — Deploy Edge Functions

```bash
# Deploy all 4 functions at once
supabase functions deploy score-submit
supabase functions deploy leaderboard
supabase functions deploy platform-stats
supabase functions deploy ai-notify

# Verify deployment
supabase functions list
```

Function URLs after deployment:
```
https://ggmzonqlohbypgyubmif.supabase.co/functions/v1/score-submit
https://ggmzonqlohbypgyubmif.supabase.co/functions/v1/leaderboard
https://ggmzonqlohbypgyubmif.supabase.co/functions/v1/platform-stats
https://ggmzonqlohbypgyubmif.supabase.co/functions/v1/ai-notify
```

---

## Step 5 — Set Edge Function secrets

```bash
# Required for ai-notify function
supabase secrets set ANTHROPIC_API_KEY=your_anthropic_key_here
supabase secrets set NTFY_SERVER_URL=https://ntfy.sh
supabase secrets set NTFY_TOPIC=seozan-push

# Verify secrets are set
supabase secrets list
```

---

## Step 6 — Deploy Frontend (choose one)

### Option A — Vercel (Recommended for Next.js 15)
```bash
# From project root
npm i -g vercel
vercel --prod

# Set environment variables in Vercel dashboard or:
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add ANTHROPIC_API_KEY production
```

### Option B — Firebase Hosting (Static Export)
```bash
EXPORT_MODE=static npm run build
firebase deploy --only hosting
```

### Option C — Docker / Cloud Run
```bash
docker build -t seozan .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ... \
  -e SUPABASE_SERVICE_ROLE_KEY=eyJ... \
  seozan
```

---

## Environment Variables — Complete Reference

### Required (Supabase)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://ggmzonqlohbypgyubmif.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  # ✓ Configured
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...      # ✓ Configured
```

### Required (Site)
```bash
NEXT_PUBLIC_SITE_URL=https://global-ai-platforms.web.app
NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=ca-pub-2160449247044589
NEXT_PUBLIC_ENABLE_ADSENSE=true
```

### Optional (Claude AI features)
```bash
ANTHROPIC_API_KEY=sk-ant-...          # Analytics, push copy, translation
NEXT_PUBLIC_UMAMI_WEBSITE_ID=...      # Umami analytics website ID
NEXT_PUBLIC_UMAMI_URL=...             # Umami instance URL
NTFY_SERVER_URL=https://ntfy.sh       # Push notification server
NTFY_TOPIC=seozan-push                # Push topic
LIBRETRANSLATE_URL=https://libretranslate.com
LIBRETRANSLATE_API_KEY=...
```

---

## Supabase Dashboard — Useful Links

| Page | URL |
|------|-----|
| SQL Editor | https://supabase.com/dashboard/project/ggmzonqlohbypgyubmif/sql/new |
| Table Editor | https://supabase.com/dashboard/project/ggmzonqlohbypgyubmif/editor |
| API Docs | https://supabase.com/dashboard/project/ggmzonqlohbypgyubmif/api |
| Edge Functions | https://supabase.com/dashboard/project/ggmzonqlohbypgyubmif/functions |
| Auth Settings | https://supabase.com/dashboard/project/ggmzonqlohbypgyubmif/auth/configuration |
| Storage | https://supabase.com/dashboard/project/ggmzonqlohbypgyubmif/storage/buckets |
| Logs | https://supabase.com/dashboard/project/ggmzonqlohbypgyubmif/logs/edge-functions |

---

## Test the deployment

```bash
# Health check
curl https://global-ai-platforms.web.app/api/health

# Submit a test score
curl -X POST https://global-ai-platforms.web.app/api/scores \
  -H "Content-Type: application/json" \
  -d '{"gameId":"turbo-road","score":1500,"level":2,"playerName":"TestPlayer","durationSecs":45}'

# Fetch leaderboard
curl "https://global-ai-platforms.web.app/api/leaderboard?gameId=turbo-road&limit=5"

# Test Edge Function directly
curl "https://ggmzonqlohbypgyubmif.supabase.co/functions/v1/leaderboard?gameId=turbo-road"

# Platform stats
curl "https://ggmzonqlohbypgyubmif.supabase.co/functions/v1/platform-stats"
```

---

## What was replaced (Firebase → Supabase)

| Firebase | Supabase | File |
|----------|----------|------|
| Firestore `scores` collection | PostgreSQL `scores` table | `supabaseAdmin.ts` |
| Firebase Admin SDK | Supabase Service Role client | `lib/server/supabaseAdmin.ts` |
| Cloud Functions | Edge Functions (Deno) | `supabase/functions/` |
| Firebase Rules | Row Level Security (RLS) | `schema.sql` |
| Firebase Realtime | Supabase Realtime | `lib/supabase.ts` |

Firebase is still used for:
- PWA Web Push (VAPID key) — via `firebase-messaging-sw.js`
- Firebase Hosting (optional frontend target)

---

## Realtime Leaderboard (bonus)

Already configured in `lib/supabase.ts` — `subscribeLeaderboard()`.  
Uses Supabase Realtime Postgres Changes — zero additional setup.

```typescript
import { subscribeLeaderboard } from "@/lib/supabase";

const unsubscribe = subscribeLeaderboard("turbo-road", (scores) => {
  setScores(scores); // Re-renders leaderboard live
});
return () => unsubscribe();
```
