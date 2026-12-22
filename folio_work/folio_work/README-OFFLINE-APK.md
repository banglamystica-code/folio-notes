# Folio Notes Offline Android build

This package preserves the original Next.js web app and adds an offline Android build path.

## Offline behavior
- Android build uses browser localStorage for notes, folders, tags, checklist/editor content, favorites, pinning and trash.
- A fresh install starts with an empty workspace. No demo notes or sample projects are inserted. Notes, folders, tags, checklist/editor content, favorites, pinning and trash are saved locally on the device.
- Older builds that contain the shipped “Alex Morgan” demo workspace are migrated to a clean workspace on launch. Other workspaces and user notes are preserved.
- The normal web app continues using the existing `/api/workspace` PostgreSQL backend.
- Offline APK data is stored only on the device. It does not sync with the web app and may be lost if app data is cleared or the app is uninstalled.

## Build APK with GitHub Actions
1. Create a GitHub repository and upload all files, including the hidden `.github` folder.
2. Open **Actions** and enable workflows if GitHub asks.
3. Select **Build Folio Notes Offline APK** and click **Run workflow**.
4. When it finishes, download the `Folio-Notes-Offline-APK` artifact.
5. Extract the artifact ZIP and install `app-debug.apk` on Android.

## Build locally
Requires Node.js 22, Java 21, Android SDK, and Android platform tools.

```bash
npm install
npm run mobile:build
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.

Package ID: `com.hamim.folionotes`
