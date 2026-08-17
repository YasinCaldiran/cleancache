# CleanCache

> **Clear. Reload. Start fresh.**

A production-ready, privacy-first browser extension for developers and power users.
Clear site data and hard reload in one click — cache, storage, cookies, service workers, and more.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Manifest Version: 3](https://img.shields.io/badge/Manifest-V3-indigo)](https://developer.chrome.com/docs/extensions/mv3/intro/)

---

## Features

| Feature | Chrome | Edge | Brave | Opera | Firefox | Safari |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Hard Reload (bypass cache) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Clear site HTTP cache | ✓ | ✓ | ✓ | ✓ | ⚠️¹ | — |
| Clear Cache Storage | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Clear LocalStorage | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Clear IndexedDB | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Clear Service Workers | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Clear site Cookies | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Browser-wide cleanup | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Context menu | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Keyboard shortcuts | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Dark / Light / System theme | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Custom presets | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Protected sites list | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Settings export / import | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

> ¹ Firefox clears the **entire browser cache** — per-site HTTP cache scoping is not supported (Firefox API limitation).

---

## Privacy

- **Zero backend** — no servers, no telemetry, no analytics
- **Zero remote content** — no CDN, no external fonts, no external images
- **Zero tracking** — no URLs stored, no site names logged
- All data stored locally in `chrome.storage.local` / `browser.storage.local`
- Only integer counters are stored for statistics (no URLs, no timestamps per site)

---

## Cleanup Presets

| Preset | What it clears | Use case |
|---|---|---|
| **Quick Refresh** | Nothing — hard reload only | Check for visual changes |
| **Developer Reset** | Cache, Cache Storage, LocalStorage, IndexedDB, Service Workers | Local dev — no cookie impact |
| **Site Reset** | Cache Storage, LocalStorage, IndexedDB, Service Workers | Standard reset |
| **Deep Reset** | All of Developer Reset + Cookies | Full reset, sign-out included |
| **Browser Cache** | HTTP cache (browser-wide) | General cache flush |
| **Custom** | You choose | Any combination |

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Alt + Shift + R` | Hard reload current tab |
| `Alt + Shift + X` | Reset current site (default preset) |

Shortcuts can be reconfigured in:
- Chrome/Edge/Brave: `chrome://extensions/shortcuts`
- Firefox: `about:addons` → Gear icon → Manage Extension Shortcuts
- Opera: `opera://extensions/shortcuts`

---

## Installation

### Chrome Web Store / Edge Add-ons / Firefox Add-ons

> Store submission coming soon. Use the manual install method below in the meantime.

### Manual Install (Developer Mode)

**Chrome / Edge / Brave / Opera:**

1. Download or build the extension (see [Build](#build))
2. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`, `opera://extensions`)
3. Enable **Developer mode**
4. Click **Load unpacked**
5. Select the `dist/chrome/` directory

**Firefox:**

1. Open `about:debugging`
2. Click **This Firefox**
3. Click **Load Temporary Add-on...**
4. Select `dist/firefox/manifest.json`

> Firefox temporary add-ons are removed when Firefox restarts.
> For permanent installation, submit to [addons.mozilla.org](https://addons.mozilla.org).

**Safari:** See [SAFARI_BUILD.md](SAFARI_BUILD.md)

---

## Build

### Prerequisites

- **Node.js** 18 or later (uses built-in `node:test`, `node:assert`, `zlib`)
- No npm install required for the build — zero external runtime dependencies

### Commands

```bash
# Generate icon PNG files (run once)
node scripts/generate-icons.mjs

# Run tests
node --test tests/validation.test.js tests/cleanup.test.js tests/compatibility.test.js

# Build all browser distributions
node scripts/build.mjs

# Verify build integrity
node scripts/verify.mjs

# Package as .zip files (store-ready)
node scripts/package.mjs
```

Or using npm scripts:

```bash
npm run icons    # Generate icons
npm test         # Run tests
npm run build    # Build all targets
npm run verify   # Verify build
npm run package  # Create release ZIPs
```

### Build Output

```
dist/
  chrome/          → Chrome, Chromium
  edge/            → Microsoft Edge
  brave/           → Brave Browser
  opera/           → Opera
  firefox/         → Mozilla Firefox
  safari-source/   → Safari (requires Xcode on macOS)
release/
  CleanCache-Chrome-v1.0.0.zip
  CleanCache-Firefox-v1.0.0.zip
  ...
```

---

## Architecture

```
src/
  background/
    background.js       Message handler, context menus, keyboard commands
  compatibility/
    api.js              Promise adapter (Chrome callbacks → Promise)
    capabilities.js     Feature detection per browser
    chromium.js         Chromium-specific adapter
    firefox.js          Firefox-specific adapter
    safari.js           Safari-specific adapter
  core/
    browser-cleanup.js  Browser-wide data cleanup
    cleaner.js          Operation orchestrator (single entry point)
    hard-reload.js      Hard reload (bypassCache: true)
    site-reset.js       Site-scoped data cleanup
    storage.js          Settings, presets, protected sites, stats
    validation.js       URL and domain validation
  popup/
    popup.html          Popup HTML
    popup.css           Design system (CSS variables, dark/light)
    popup.js            Popup controller
  options/
    options.html        Settings page HTML
    options.css         Options page styles
    options.js          Settings page controller
  shared/
    constants.js        All shared constants (data types, presets, etc.)
    icons.js            Inline SVG icon system
    theme.js            Theme switching
    utils.js            Shared utility functions
manifests/
  manifest.chromium.json
  manifest.firefox.json
  manifest.safari.json
icons/                  Generated PNG icons
scripts/
  generate-icons.mjs   Icon generator (Node.js only, no deps)
  build.mjs            Build script
  verify.mjs           Integrity checker
  package.mjs          ZIP packager
tests/
  validation.test.js   URL/domain validation tests
  cleanup.test.js      Preset and data type logic tests
  compatibility.test.js API adapter and capability tests
```

### Key Design Decisions

**Single source, multiple manifests**
The same source code targets all browsers. The build script copies `src/` and injects the browser-specific `manifest.json`.

**Capability-driven UI**
All features are toggled based on what the current browser supports (`capabilities.js`). Firefox's per-site HTTP cache limitation is handled automatically.

**Firefox MV3 with `background.scripts`**
Firefox MV3 uses `background.scripts` (persistent-ish) instead of `background.service_worker`. The same `background.js` works in both contexts.

**Lazy host permissions**
The extension does not request `<all_urls>` at install time. Site-specific cookie access uses `optional_host_permissions` — requested lazily when the user actually uses cookie-based features.

**Zero external dependencies**
No webpack, no rollup, no npm runtime packages. Build scripts use only Node.js built-in modules.

---

## Tests

```
94 tests | 0 failures | 15 test suites
```

Tests use the Node.js built-in `node:test` runner (Node 18+).
All tests are pure function tests — no browser API required.

---

## Browser-Specific Notes

### Firefox
- HTTP cache clearing clears the **entire browser cache** (not just the current site)
- CleanCache shows a notice when this limitation applies
- `background.scripts` is used instead of `background.service_worker`
- Extension ID: `cleancache@mehmetyasincaldiran`

### Safari
- Requires macOS + Xcode for packaging
- See [SAFARI_BUILD.md](SAFARI_BUILD.md)
- Some APIs (LocalStorage, Cookies, IndexedDB scoped clearing) may not be available

### Chromium (Chrome, Edge, Brave, Opera)
- Full feature set including per-site HTTP cache clearing
- Service worker (non-persistent) background context

---

## Permissions

| Permission | Why it's needed |
|---|---|
| `activeTab` | Access the current tab's URL and ID |
| `tabs` | Query active tab, reload tabs |
| `storage` | Store settings, presets, protected sites locally |
| `browsingData` | Clear cache, storage, history, form data |
| `cookies` | Clear site cookies |
| `contextMenus` | Add right-click menu entries |
| `scripting` | Unregister service workers from page context |
| `optional_host_permissions` | Lazy permission for cookie access |

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Run tests: `npm test`
4. Build: `npm run build`
5. Verify: `npm run verify`
6. Submit a pull request

---

## License

[MIT](LICENSE) — Mehmet Yasin Çaldıran
