#!/usr/bin/env bash
# Baut die Test-APK: bash tools/apk.sh  (braucht Node >= 24 für die Capacitor-CLI, Java 21, ANDROID_HOME)
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
node node_modules/@capacitor/cli/bin/capacitor sync android
cd android && ./gradlew --no-daemon -q assembleDebug
cp app/build/outputs/apk/debug/app-debug.apk ../splashh.apk && ls -la ../splashh.apk
