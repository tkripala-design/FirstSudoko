#!/usr/bin/env bash
set -euo pipefail

# Builds a sideloadable Android APK (Kanso-Sudoku.apk) locally.
# Requires: Node.js 20+, JDK 21, and Android SDK (ANDROID_HOME set).

echo "1/4 Building production web bundle..."
npm install --legacy-peer-deps
npm run build

echo "2/4 Configuring Capacitor Android project..."
npm install --legacy-peer-deps @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7
if [ ! -d "android" ]; then
  npx cap add android
fi
npx cap sync android

echo "3/4 Applying launcher icons..."
for dir in android/app/src/main/res/mipmap-*; do
  if [ -f "$dir/ic_launcher.png" ]; then
    cp public/pwa-512x512.png "$dir/ic_launcher.png"
  fi
  if [ -f "$dir/ic_launcher_round.png" ]; then
    cp public/pwa-maskable-512x512.png "$dir/ic_launcher_round.png"
  fi
  if [ -f "$dir/ic_launcher_foreground.png" ]; then
    cp public/pwa-maskable-512x512.png "$dir/ic_launcher_foreground.png"
  fi
done

echo "4/4 Compiling Android APK..."
(cd android && chmod +x gradlew && ./gradlew assembleDebug)
cp android/app/build/outputs/apk/debug/app-debug.apk Kanso-Sudoku.apk

echo "Done! Sideload Kanso-Sudoku.apk onto your Android phone."
