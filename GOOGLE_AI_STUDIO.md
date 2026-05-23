# Seozan × Google AI Studio Build Mode
## Integration & Continuation Guide — v1.1.0

This document describes exactly what to provide to Google AI Studio
Build Mode to continue or extend the Seozan project.

---

## Master Prompt for Google AI Studio

Paste the following into AI Studio Build Mode to continue development:

```
PROJECT: Seozan — 10 Addictive 3D Mini-Games Platform
STACK:   Next.js 15.1 App Router + React 19 + Three.js r171 + @react-three/fiber v8.17
         + Angular 17 (Web Components shell) + Firebase 11 + Tailwind CSS 3.4
         + Zustand v5 + Framer Motion 11 + Supabase v2.47
         + Claude AI Sonnet 4.6 (analytics, push, translation)
STATE:   Production-ready v1.1.0. All 10 games implemented. Firebase + Supabase configured.
         Three open-source Google-service replacements active (see OPEN_SOURCE_ALTS below).

ARCHITECTURE:
  /seozan (Turborepo monorepo)
  ├── apps/web           → Next.js 15 main app (SSG + standalone)
  │   └── src/
  │       ├── app/       → App Router pages (React 19 Server Components)
  │       ├── components/→ GameHub, Header, Footer, CookieBanner, GameHUD
  │       ├── games/     → 10 fully implemented R3F 3D games
  │       ├── lib/       → firebase.ts, supabase.ts, utils.ts, sound.ts
  │       │                umami.ts ← NEW (analytics)
  │       │                ai-push.ts ← NEW (push notifications)
  │       │                ai-translate.ts ← NEW (multilingual)
  │       ├── store/     → Zustand v5 gameStore.ts
  │       └── types/     → games.ts (GAMES_REGISTRY)
  ├── apps/angular-shell → Angular 17 Web Component (seozan-game-shell)
  └── firebase.json      → Firebase Hosting + Firestore rules

GAMES (all 3D, all infinite loop):
  1. turbo-road    → Endless car racing, 3 lanes, obstacles, power-ups
  2. word-storm    → Falling 3D letters, type valid words to destroy
  3. math-blitz    → Floating equation + 4 portal answers, combo system
  4. pixel-snake   → 3D snake on glowing grid, portals, ghost mode
  5. bubble-burst  → Physics bubble shooter, match-3 burst
  6. stack-master  → Infinite 3D tower stacking, precision cuts
  7. memory-grid   → 4×4 holographic tile sequence memory
  8. gravity-flip  → 3D tunnel runner, flip gravity to survive
  9. type-speed    → Falling 3D word blocks, multilingual (EN/FR/AR)
  10. trivia-quest → Holographic portal Q&A, 500+ questions, streaks

OPEN_SOURCE_ALTS (Google service replacements powered by Claude AI Sonnet 4.6):
  1. Google Analytics (GA4) → Umami Analytics
     File: src/lib/umami.ts
     Claude Role: Adaptive Thinking — analyses raw Umami stats, benchmarks
                  against industry data via Web Research, returns actionable insights
     Deploy: docker run -p 3000:3000 ghcr.io/umami-software/umami:postgresql-latest

  2. Firebase Cloud Messaging (FCM) → ntfy.sh + Web Push (VAPID)
     File: src/lib/ai-push.ts
     Claude Role: Generates personalised, multilingual notification copy;
                  adapts tone by event type, player language, and game context
     Deploy: docker run -p 80:80 binwiederhier/ntfy serve

  3. Google Cloud Translation API → LibreTranslate + Claude AI
     File: src/lib/ai-translate.ts
     Claude Role: Refines LibreTranslate NMT output with gaming-domain context,
                  cultural nuance, and current terminology via Web Research
     Deploy: docker run -p 5000:5000 libretranslate/libretranslate

DEPENDENCY VERSIONS (modern 2024 / early 2025):
  next:                    15.1.6
  react:                   19.0.0
  three:                   0.171.0
  @react-three/fiber:      8.17.14
  @react-three/drei:       9.122.3
  zustand:                 5.0.3
  framer-motion:           11.15.0
  firebase:                11.3.1
  @supabase/supabase-js:   2.47.12
  @anthropic-ai/sdk:       0.37.0
  lucide-react:            0.469.0
  tailwindcss:             3.4.17
  typescript:              5.7.3

DEPLOYMENT TARGETS (all supported):
  • Vercel          → vercel.json configured (Next.js 15 serverless)
  • Firebase Hosting→ firebase.json + EXPORT_MODE=static
  • Google Cloud Run→ Dockerfile + app.yaml configured
  • GitHub Pages    → via next export static output
  • Custom domain   → CNAME ready

POLICY COMPLIANCE:
  • GDPR: Umami analytics (no cookies), cookie consent banner, zero tracking default
  • COPPA: no data collection for any age
  • Content: E-rated, no violence/gambling/adult content
  • Global: no geo-blocking, CDN-served, no VPN required
  • AdSense-safe: all game categories compliant

ENV VARIABLES (v1.1.0 additions):
  ANTHROPIC_API_KEY                 → Claude AI Sonnet 4.6 (analytics/push/translate)
  NEXT_PUBLIC_UMAMI_WEBSITE_ID      → Umami analytics website ID
  NEXT_PUBLIC_UMAMI_URL             → Self-hosted Umami instance URL
  NTFY_SERVER_URL                   → ntfy push server (default: ntfy.sh)
  NTFY_TOPIC                        → Push notification topic
  LIBRETRANSLATE_URL                → LibreTranslate instance URL
  LIBRETRANSLATE_API_KEY            → LibreTranslate API key (optional for public)

SUPABASE KEYS (project: ggmzonqlohbypgyubmif):
  NEXT_PUBLIC_SUPABASE_ANON_KEY     → eyJhbGciOiJIUzI1NiIsInR5cCI6... (configured ✓)
  SUPABASE_SERVICE_ROLE_KEY         → eyJhbGciOiJIUzI1NiIsInR5cCI6... (configured ✓)

WHAT TO ASK AI STUDIO TO DO:
  • "Add AdMob/AdSense banner to game pages"
  • "Add user authentication with Firebase Auth"
  • "Generate 490 more trivia questions for all 10 categories"
  • "Add a multiplayer mode using Firebase Realtime Database"
  • "Create an Admin dashboard to manage scores"
  • "Add sound effects using Tone.js"
  • "Translate all UI text to Arabic using ai-translate.ts"
  • "Add a new game: [describe game]"
  • "Optimize Three.js r171 performance for low-end devices"
  • "Add Google Play Games Services integration"
  • "Deploy Umami analytics to self-hosted server"
  • "Set up ntfy push notifications for new records"
```

---

## Firebase Console Setup — Step by Step

### Step 1 — Create Project
1. Go to https://console.firebase.google.com
2. Click **Add project** → Name: `seozan-games`
3. Disable Google Analytics (replaced by Umami in v1.1.0)
4. Click **Create project**

### Step 2 — Add Web App
1. Click **</>** (Web) icon
2. App nickname: `Seozan Web`
3. Check **Firebase Hosting** → **Register app**
4. **Copy the config object** — you need these values for `.env.local`

### Step 3 — Enable Firestore
1. Build → Firestore Database → **Create database**
2. Mode: **Production mode**
3. Region: `nam5` (US multi-region) or `eur3` (EU) depending on your audience
4. Click **Enable**

### Step 4 — Deploy Security Rules
```bash
# From project root
firebase login
firebase use global-ai-platforms
firebase deploy --only firestore:rules,firestore:indexes
```

### Step 5 — Enable Hosting
```bash
firebase deploy --only hosting
```

---

## Open-Source Google Service Replacements
### Powered by Claude AI Sonnet 4.6 — Web Researching & Adaptive Thinking

### 1. Umami Analytics → replaces Google Analytics / Firebase Analytics

**Why:** Zero cookies, self-hosted, GDPR-compliant, $0/month vs GA's vendor lock-in.
**Claude AI role:** Transforms raw session counts into strategic game-design insights.

```bash
# Self-host Umami (PostgreSQL backend — Supabase-compatible)
docker run -d \
  --name umami \
  -e DATABASE_URL=postgresql://postgres:[password]@db.ggmzonqlohbypgyubmif.supabase.co:5432/umami \
  -e APP_SECRET=your_random_secret \
  -p 3001:3000 \
  ghcr.io/umami-software/umami:postgresql-latest

# Or deploy to Vercel in one click:
# https://vercel.com/new/clone?repository-url=https://github.com/umami-software/umami
```

**Usage in Seozan:**
```typescript
import { analytics, getAIInsights } from "@/lib/umami";

// Track game events
analytics.gameStart("turbo-road", "en");
analytics.gameOver("turbo-road", 4200, 3, 187);

// Get Claude AI adaptive insights (server-side)
const insights = await getAIInsights();
// → { summary, topGame, avgSession, dropOffRate, suggestions[] }
```

**Cost comparison:**
| Service | Cost | Data ownership | GDPR |
|---------|------|---------------|------|
| Google Analytics 4 | Free (data sold) | Google | Risk |
| Firebase Analytics | Free (Firebase vendor) | Google | Risk |
| **Umami (self-hosted)** | **~$0 on Vercel/Supabase** | **You** | **✓** |

---

### 2. ntfy + Web Push → replaces Firebase Cloud Messaging (FCM)

**Why:** Self-hosted, Apache 2.0, no Google SDK, works on all platforms including iOS via app.
**Claude AI role:** Generates personalised, context-aware push copy in EN/FR/AR.

```bash
# Self-host ntfy
docker run -d \
  --name ntfy \
  -v /var/cache/ntfy:/var/cache/ntfy \
  -v /etc/ntfy:/etc/ntfy \
  -p 80:80 \
  binwiederhier/ntfy serve \
  --cache-file /var/cache/ntfy/cache.db \
  --attachment-cache-dir /var/cache/ntfy/attachments

# Or use the free public ntfy.sh instance (no registration required for basic use)
```

**Usage in Seozan:**
```typescript
import { notifyPlayer } from "@/lib/ai-push";

// Claude AI generates the copy, ntfy delivers it
await notifyPlayer({
  event:      "new_record",
  gameId:     "pixel-snake",
  playerName: "Ahmed",
  score:      18_400,
  lang:       "ar",
});
// Claude AI generates Arabic notification → delivered via ntfy → player device
```

**Cost comparison:**
| Service | Cost | Vendor lock-in | Platforms |
|---------|------|---------------|-----------|
| Firebase FCM | Free (Firebase quota) | Google SDK required | Android/Web |
| **ntfy + Web Push** | **$0 (self-hosted)** | **None** | **All** |

---

### 3. LibreTranslate + Claude AI → replaces Google Cloud Translation API

**Why:** Open-source NMT, self-hostable, AGPL-3.0. Claude AI adds gaming context.
**Claude AI role:** Refines machine translations with domain expertise & cultural nuance.

```bash
# Self-host LibreTranslate
docker run -d \
  --name libretranslate \
  -p 5000:5000 \
  libretranslate/libretranslate \
  --load-only en,fr,ar

# Or use the public API (free tier — 80 req/hour)
# https://libretranslate.com
```

**Usage in Seozan:**
```typescript
import { translate, translateBatch, detectLanguage } from "@/lib/ai-translate";

// Single string: LibreTranslate → Claude AI refinement
const { translated, engine } = await translate(
  "You scored {score} — a new record!",
  "en",
  "ar"
);
// → { translated: "لقد سجّلت {score} نقطة — رقم قياسي جديد!", engine: "claude-ai" }

// Batch: entire i18n namespace in one Claude AI call
const arStrings = await translateBatch(
  { gameOver: "Game Over", newRecord: "New Record!", tryAgain: "Try Again" },
  "en", "ar"
);

// Auto-detect player language
const lang = await detectLanguage("مرحباً، كيف حالك؟"); // → "ar"
```

**Cost comparison:**
| Service | Cost (1M chars/month) | Self-hostable |
|---------|----------------------|---------------|
| Google Cloud Translation | $20.00 | No |
| DeepL API | $25.00 | No |
| **LibreTranslate + Claude AI** | **~$0.50 (API calls only)** | **Yes** |

---

## Google Cloud Run Deployment

```bash
# Build and push container
gcloud builds submit --tag gcr.io/global-ai-platforms/seozan

# Deploy to Cloud Run (global, auto-scaling, Next.js 15)
gcloud run deploy seozan \
  --image gcr.io/global-ai-platforms/seozan \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,NEXT_PUBLIC_SITE_URL=https://seozan.run.app

# Map custom domain
gcloud run domain-mappings create \
  --service seozan \
  --domain yourdomain.com \
  --region us-central1
```

---

## Multi-Region CDN (Recommended for Global Access)

| Platform      | CDN Locations | Setup  |
|---------------|--------------|--------|
| Vercel        | 100+ PoPs    | Auto   |
| Firebase CDN  | 150+ PoPs    | Auto   |
| Cloud CDN     | 100+ PoPs    | Manual |
| Cloudflare    | 300+ PoPs    | DNS    |

---

## Information Needed from You

| Feature | What You Need to Provide |
|---------|--------------------------:|
| Firebase Global Leaderboard | Firebase config (API key, Project ID, App ID) |
| Supabase Leaderboard | Supabase URL + anon key (**configured ✓**) |
| Custom Domain | Your domain name + DNS access |
| Google Analytics | **Replaced by Umami** — set NEXT_PUBLIC_UMAMI_WEBSITE_ID |
| AdSense Monetization | AdSense Publisher ID (ca-pub-XXXXXXXX) |
| Google Play (TWA) | Google Play developer account |
| Cloud Run | GCP Project ID + billing enabled |
| Push Notifications | **Replaced by ntfy** — set NTFY_SERVER_URL + NTFY_TOPIC |
| Translation | **Replaced by LibreTranslate + Claude AI** — set ANTHROPIC_API_KEY |
| Custom Game | Game name, rules, visual theme |

---

## Questions for the Developer

1. **Domain** — Do you have a custom domain for Seozan?
2. **Umami hosting** — Self-host Umami or use the managed Umami Cloud?
3. **ntfy hosting** — Self-host ntfy or use the free public ntfy.sh?
4. **LibreTranslate** — Self-host (en/fr/ar only) or use libretranslate.com API?
5. **ANTHROPIC_API_KEY** — Add your key to Vercel environment variables to activate all Claude AI features.
6. **Additional games** — Do you want any of the 10 games restyled or replaced?
7. **Arabic full UI** — Should the entire UI be available in Arabic? (ai-translate.ts is ready)
8. **Play Store** — Should I generate a TWA wrapper for Google Play?
