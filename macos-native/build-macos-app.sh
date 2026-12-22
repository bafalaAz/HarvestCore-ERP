#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
APP_DIR="$ROOT_DIR/dist/macOS/HarvestCore ERP.app"
CONTENTS="$APP_DIR/Contents"
WEB_DEST="$CONTENTS/Resources/web"

rm -rf "$ROOT_DIR/dist/macOS/FoodFlow ERP.app" "$APP_DIR"
mkdir -p "$CONTENTS/MacOS" "$WEB_DEST"

echo "Compiling native macOS HarvestCore ERP.app (Swift + WKWebView)..."
swiftc -O \
  -framework Cocoa \
  -framework WebKit \
  "$ROOT_DIR/macos-native/main.swift" \
  -o "$CONTENTS/MacOS/HarvestCoreERP"

cp "$ROOT_DIR/index.html" "$ROOT_DIR/manifest.webmanifest" "$ROOT_DIR/sw.js" "$WEB_DEST/"
cp -R "$ROOT_DIR/css" "$ROOT_DIR/js" "$ROOT_DIR/assets" "$WEB_DEST/"
cp "$ROOT_DIR/assets/icons/icon.icns" "$CONTENTS/Resources/AppIcon.icns"

cat > "$CONTENTS/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>en</string>
  <key>CFBundleDisplayName</key>
  <string>HarvestCore ERP</string>
  <key>CFBundleExecutable</key>
  <string>HarvestCoreERP</string>
  <key>CFBundleIconFile</key>
  <string>AppIcon</string>
  <key>CFBundleIdentifier</key>
  <string>com.harvestcore.erp.desktop</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>HarvestCore ERP</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundleVersion</key>
  <string>1</string>
  <key>LSMinimumSystemVersion</key>
  <string>12.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
PLIST

echo "Success! Native macOS app generated at: $APP_DIR"
