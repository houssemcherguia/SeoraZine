# Seozan — TWA (Trusted Web Activity) for Google Play

## Prerequisites
- Node.js ≥ 18
- Java JDK 11+
- Android Studio (for signing)

## Build Steps

### 1. Install Bubblewrap CLI
```bash
npm install -g @bubblewrap/cli
```

### 2. Initialize project
```bash
cd twa
bubblewrap init --manifest=https://global-ai-platforms.web.app/manifest.json
```

### 3. Build APK / AAB
```bash
bubblewrap build
```
Output: `app-release-signed.aab` → upload to Google Play

### 4. Digital Asset Links (REQUIRED)
Create this file at your domain:
`https://global-ai-platforms.web.app/.well-known/assetlinks.json`

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "app.seozan.games",
    "sha256_cert_fingerprints": ["YOUR_APK_SHA256_FINGERPRINT"]
  }
}]
```

Get fingerprint after signing:
```bash
keytool -list -v -keystore android.keystore -alias seozan
```

### 5. Google Play Store Listing
- Package name: `app.seozan.games`
- Category: Games → Arcade
- Content rating: Everyone (E)
- Min Android: 5.0 (API 21)
- Target Android: 14 (API 34)
