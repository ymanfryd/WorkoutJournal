#!/bin/bash
set -e

cd "$(dirname "$0")/.."

VERSION_NAME=$(grep "versionName" android/app/build.gradle | head -1 | awk -F'"' '{print $2}')
VERSION_CODE=$(grep "versionCode" android/app/build.gradle | head -1 | awk '{print $2}')
echo "→ Building version $VERSION_NAME (code $VERSION_CODE)"

cd android
./gradlew --stop > /dev/null 2>&1 || true
./gradlew clean
./gradlew assembleRelease
cd ..

APK_SRC="android/app/build/outputs/apk/release/app-release.apk"
DEST_DIR="$HOME/Desktop/wj"
APK_VERSIONED="WorkoutJournal-$VERSION_NAME.apk"
APK_LATEST="WorkoutJournal.apk"

mkdir -p "$DEST_DIR"
cp "$APK_SRC" "$DEST_DIR/$APK_VERSIONED"
cp "$APK_SRC" "$DEST_DIR/$APK_LATEST"

echo ""
echo "Done. APKs ready at:"
echo "  $DEST_DIR/$APK_VERSIONED"
echo "  $DEST_DIR/$APK_LATEST"
echo "Version: $VERSION_NAME (versionCode $VERSION_CODE)"
echo ""
echo "→ GitHub: gh release upload v$VERSION_NAME $DEST_DIR/$APK_LATEST"
