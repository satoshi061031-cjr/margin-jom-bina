#!/bin/bash
# Build Margin.app for the Jom-Bina competition version.
# Compiles the Swift AppKit launcher and packages it with the bundled web
# assets into build/ (git-ignored). No Xcode project required.
set -euo pipefail

cd "$(dirname "$0")"

APP_NAME="Margin"
BUNDLE_ID="io.github.satoshi061031-cjr.margin-jom-bina"
BUILD_DIR="build"
APP_DIR="$BUILD_DIR/$APP_NAME.app"
CONTENTS="$APP_DIR/Contents"

rm -rf "$APP_DIR"
mkdir -p "$CONTENTS/MacOS" "$CONTENTS/Resources/WebAssets"

echo "==> Compiling Swift sources"
MACOSX_DEPLOYMENT_TARGET=13.0 swiftc -module-cache-path "$BUILD_DIR/ModuleCache" \
  Sources/main.swift \
  -framework Cocoa -framework WebKit \
  -o "$CONTENTS/MacOS/$APP_NAME"

echo "==> Writing Info.plist"
cat > "$CONTENTS/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleName</key><string>Margin</string>
    <key>CFBundleDisplayName</key><string>Margin</string>
    <key>CFBundleIdentifier</key><string>$BUNDLE_ID</string>
    <key>CFBundleVersion</key><string>1.0</string>
    <key>CFBundleShortVersionString</key><string>1.0</string>
    <key>CFBundlePackageType</key><string>APPL</string>
    <key>CFBundleExecutable</key><string>Margin</string>
    <key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
    <key>LSMinimumSystemVersion</key><string>13.0</string>
    <key>NSHighResolutionCapable</key><true/>
    <key>NSPrincipalClass</key><string>NSApplication</string>
</dict>
</plist>
PLIST

echo "==> Copying web assets (runtime files only, tests excluded)"
for f in index.html styles.css app.js data.js pane-sizes.js; do
  if [ ! -f "../$f" ]; then
    echo "Missing ../$f — run this script from a checkout that includes the web workspace." >&2
    exit 1
  fi
  cp "../$f" "$CONTENTS/Resources/WebAssets/$f"
done

codesign --force --sign - "$APP_DIR"
echo "==> Built $APP_DIR"
echo "Run it with: open $APP_DIR"
