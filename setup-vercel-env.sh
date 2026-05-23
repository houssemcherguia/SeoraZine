#!/usr/bin/env bash
# Seozan — Auto-configure Vercel environment variables
# Run: bash scripts/setup-vercel-env.sh
# Requires: vercel CLI logged in

set -e
echo "Setting up Vercel environment variables for Seozan..."
echo "Project: global-ai-platforms"
echo ""

# Helper: set env var for all environments
venv() {
  echo "  → $1"
  echo "$2" | vercel env add "$1" production --yes 2>/dev/null || true
  echo "$2" | vercel env add "$1" preview    --yes 2>/dev/null || true
  echo "$2" | vercel env add "$1" development --yes 2>/dev/null || true
}

# Firebase client (public)
venv NEXT_PUBLIC_FIREBASE_API_KEY            "AIzaSyCPiTv6nXr39Ctx6zN_5IfZ4DL2d8weDaM"
venv NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN        "global-ai-platforms.firebaseapp.com"
venv NEXT_PUBLIC_FIREBASE_PROJECT_ID         "global-ai-platforms"
venv NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET     "global-ai-platforms.firebasestorage.app"
venv NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID "996063174842"
venv NEXT_PUBLIC_FIREBASE_APP_ID             "1:996063174842:web:3aa3df65233a8aee5b6283"
venv NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID     "G-KHE93GM2MM"
venv NEXT_PUBLIC_FIREBASE_VAPID_KEY          "Lzg1hKE9GgIK9SglZDJg-3D51x6v03tWTz5AetQ091c"

# Firebase Admin (server — SENSITIVE)
venv FIREBASE_PROJECT_ID    "global-ai-platforms"
venv FIREBASE_CLIENT_EMAIL  "firebase-adminsdk-fbsvc@global-ai-platforms.iam.gserviceaccount.com"
venv FIREBASE_PRIVATE_KEY_ID "dc1bf7a9e7a04123efbad5b0d9e6c89f3fe0c885"
echo "  → FIREBASE_PRIVATE_KEY (paste from .env.local when prompted)"
cat .env.local | grep FIREBASE_PRIVATE_KEY= | cut -d= -f2- | vercel env add FIREBASE_PRIVATE_KEY production --yes 2>/dev/null || \
  echo "    ⚠  Set FIREBASE_PRIVATE_KEY manually in Vercel dashboard"

# Supabase (keys configured — project: ggmzonqlohbypgyubmif)
venv NEXT_PUBLIC_SUPABASE_URL "https://ggmzonqlohbypgyubmif.supabase.co"
venv NEXT_PUBLIC_SUPABASE_ANON_KEY "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdnbXpvbnFsb2hieXBneXVibWlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzOTE2MzAsImV4cCI6MjA5NDk2NzYzMH0.U-A18in85GkGs-ADEFdOx7eZ2dAKyCLfeCutDu9ay5A"
echo "  → SUPABASE_SERVICE_ROLE_KEY (server-only — set in Vercel dashboard)"
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdnbXpvbnFsb2hieXBneXVibWlmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTM5MTYzMCwiZXhwIjoyMDk0OTY3NjMwfQ.RBLoO6Ro7k94CD73S42xMvgkOcU9nEkFQSToQlU86tU" | vercel env add SUPABASE_SERVICE_ROLE_KEY production --yes 2>/dev/null || \
  echo "    ⚠  Set SUPABASE_SERVICE_ROLE_KEY manually in Vercel dashboard"

# Claude AI Sonnet 4.6 — open-source alternative integrations
echo "  → ANTHROPIC_API_KEY (get from console.anthropic.com)"
echo "  → NEXT_PUBLIC_UMAMI_WEBSITE_ID (from your Umami dashboard)"
echo "  → NEXT_PUBLIC_UMAMI_URL (your Umami instance URL)"
venv NTFY_SERVER_URL "https://ntfy.sh"
venv NTFY_TOPIC      "seozan-push"
venv LIBRETRANSLATE_URL "https://libretranslate.com"

# AdSense
venv NEXT_PUBLIC_ADSENSE_PUBLISHER_ID "ca-pub-2160449247044589"
venv NEXT_PUBLIC_ENABLE_ADSENSE        "true"

# Feature flags
venv NEXT_PUBLIC_ENABLE_ANALYTICS             "true"
venv NEXT_PUBLIC_ENABLE_GLOBAL_LEADERBOARD    "true"
venv NEXT_PUBLIC_ENABLE_PUSH_NOTIFICATIONS    "true"
venv NEXT_PUBLIC_ENABLE_SOUND                 "true"
venv NEXT_PUBLIC_SITE_URL                     "https://global-ai-platforms.web.app"

echo ""
echo "✓ Vercel environment variables configured"
echo "  Run: vercel --prod"
