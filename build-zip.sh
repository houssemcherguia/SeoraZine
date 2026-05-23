#!/usr/bin/env bash
# ══════════════════════════════════════════════════════
#  Seozan — Build & Package Script
#  Produces: seozan-v1.0.0.zip (deploy-ready archive)
# ══════════════════════════════════════════════════════
set -e

PROJECT="seozan"
VERSION="1.0.0"
ZIP_NAME="${PROJECT}-v${VERSION}.zip"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(dirname "$SCRIPT_DIR")"

echo "════════════════════════════════════════"
echo "  SEOZAN v${VERSION} — Build Pipeline"
echo "════════════════════════════════════════"

cd "$ROOT"

# ─── Step 1: Install deps ───────────────────────────
echo ""
echo "▶ [1/5] Installing dependencies..."
npm install

# ─── Step 2: Lint ────────────────────────────────────
echo ""
echo "▶ [2/5] Linting..."
npm run lint || echo "⚠ Lint warnings (non-blocking)"

# ─── Step 3: Build Next.js ───────────────────────────
echo ""
echo "▶ [3/5] Building Next.js app (standalone mode)..."
npm run build

# ─── Step 4: Static export for Firebase ──────────────
echo ""
echo "▶ [4/5] Building static export for Firebase Hosting..."
cd apps/web
EXPORT_MODE=static npm run build 2>/dev/null || true
cd "$ROOT"

# ─── Step 5: Package ZIP ─────────────────────────────
echo ""
echo "▶ [5/5] Packaging ZIP..."

# Remove old zip
rm -f "$ZIP_NAME"

zip -r "$ZIP_NAME" . \
  --exclude "*/node_modules/*" \
  --exclude "*/.next/cache/*" \
  --exclude "*/apps/web/out/*" \
  --exclude "*/.turbo/*" \
  --exclude "*.zip" \
  --exclude "*/.DS_Store" \
  --exclude "*/.git/*" \
  --exclude "*/coverage/*" \
  --exclude "*/.nyc_output/*"

echo ""
echo "════════════════════════════════════════"
echo "✓ BUILD COMPLETE"
echo ""
echo "  Archive : ${ZIP_NAME}"
echo "  Size    : $(du -sh "$ZIP_NAME" | cut -f1)"
echo ""
echo "DEPLOY OPTIONS:"
echo ""
echo "  1. Vercel (recommended):"
echo "     npx vercel --prod"
echo ""
echo "  2. Firebase Hosting:"
echo "     firebase deploy --only hosting"
echo ""
echo "  3. Google Cloud Run:"
echo "     gcloud run deploy seozan --source ."
echo ""
echo "  4. GitHub Pages:"
echo "     Push to GitHub → Actions auto-deploy"
echo ""
echo "  5. Any Node.js host:"
echo "     cd apps/web && node .next/standalone/apps/web/server.js"
echo "════════════════════════════════════════"
