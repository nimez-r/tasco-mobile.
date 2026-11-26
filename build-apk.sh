#!/usr/bin/env bash
set -euo pipefail

echo "Installing dependencies..."
npm install

echo "Building web assets..."
npm run build

echo "Adding Capacitor Android project..."
npm install @capacitor/core @capacitor/cli @capacitor/android
if [ ! -d "android" ]; then
  npx cap add android
fi
npx cap sync android

echo "Building debug APK..."
cd android
./gradlew assembleDebug

echo ""
echo "Done! Your APK is at:"
echo "  android/app/build/outputs/apk/debug/app-debug.apk"
