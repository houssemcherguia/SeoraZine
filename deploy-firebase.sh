#!/usr/bin/env bash
# Seozan — One-command Firebase deploy
set -e

echo "═══════════════════════════════════════"
echo "  Seozan → Firebase Hosting Deploy"
echo "  Project: global-ai-platforms"
echo "═══════════════════════════════════════"

# Build static export
echo ""
echo "[1/3] Building static export..."
cd apps/web
EXPORT_MODE=static \
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyCPiTv6nXr39Ctx6zN_5IfZ4DL2d8weDaM \
NEXT_PUBLIC_FIREBASE_PROJECT_ID=global-ai-platforms \
NEXT_PUBLIC_FIREBASE_APP_ID=1:996063174842:web:3aa3df65233a8aee5b6283 \
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=global-ai-platforms.firebaseapp.com \
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=global-ai-platforms.firebasestorage.app \
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=996063174842 \
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-KHE93GM2MM \
NEXT_PUBLIC_FIREBASE_VAPID_KEY=Lzg1hKE9GgIK9SglZDJg-3D51x6v03tWTz5AetQ091c \
NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=ca-pub-2160449247044589 \
NEXT_PUBLIC_ENABLE_ADSENSE=true \
NEXT_PUBLIC_ENABLE_ANALYTICS=true \
npm run build
cd ../..

# Deploy security rules
echo ""
echo "[2/3] Deploying Firestore + RTDB rules..."
firebase use global-ai-platforms
firebase deploy --only firestore:rules,firestore:indexes,database

# Deploy hosting
echo ""
echo "[3/3] Deploying to Firebase Hosting..."
firebase deploy --only hosting

echo ""
echo "✓ Live at: https://global-ai-platforms.web.app"
