# Safari Build Instructions

CleanCache supports Safari via the [Safari Web Extension](https://developer.apple.com/documentation/safariservices/safari_web_extensions) format.

Safari packaging requires **macOS** and **Xcode 14+**.

---

## Prerequisites

- macOS 12 Monterey or later
- Xcode 14 or later (free from the Mac App Store)
- Apple Developer account (free account works for development; paid account required for distribution)

---

## Convert Web Extension to Safari Web Extension

Apple provides a command-line tool to wrap a Web Extension for Safari:

```bash
# Navigate to the project directory
cd /path/to/cleancache

# Build source first
node scripts/build.mjs

# Convert to Safari Web Extension
xcrun safari-web-extension-converter dist/safari-source \
  --project-location . \
  --app-name CleanCache \
  --bundle-identifier com.mehmetyasincaldiran.cleancache \
  --swift \
  --no-open
```

This creates an Xcode project at `./CleanCache/`.

---

## Build & Run in Xcode

1. Open `CleanCache/CleanCache.xcodeproj` in Xcode
2. Select a target device/simulator
3. Press **⌘R** to build and run
4. Open Safari → **Safari** menu → **Settings** → **Extensions** → Enable **CleanCache**

---

## Capabilities in Safari

Some browser APIs are not available in Safari Web Extensions:

| Feature | Safari Support |
|---|:---:|
| Hard Reload | ✓ |
| Cache Storage (clear) | ✓ |
| HTTP Cache (per-site) | — |
| LocalStorage (per-site) | — |
| IndexedDB (per-site) | — |
| Cookies (per-site) | — |
| Browser-wide cleanup | — |
| Context menu | ✓ |

CleanCache's capability detection system automatically disables unsupported features in Safari's popup UI.

---

## App Store Distribution

To submit to the **Mac App Store** or **iOS App Store**:

1. Set your **Team** and **Bundle Identifier** in Xcode's Signing & Capabilities
2. Archive the app: **Product** → **Archive**
3. Use **Organizer** to submit via App Store Connect

A paid Apple Developer Program membership ($99/year) is required for distribution.

---

## Minimum Requirements

- macOS: Safari 16.0+ (for Manifest V3 service_worker support)
- iOS: Safari 17.0+ (for iOS Safari Web Extensions)
