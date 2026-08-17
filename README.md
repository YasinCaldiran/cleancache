<div align="center">
  <img src="icons/icon128.png" alt="CleanCache Logo" width="128" />
  <h1>✨ CleanCache ✨</h1>
  <p><strong>Clear. Reload. Start fresh.</strong></p>

  [![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](LICENSE)
  [![Manifest Version: 3](https://img.shields.io/badge/Manifest-V3-purple)](https://developer.chrome.com/docs/extensions/mv3/intro/)
  [![Privacy: 100% Local](https://img.shields.io/badge/Privacy-100%25_Local-success)](#-privacy-first)

  <p>
    A premium, privacy-first browser extension for developers and power users.<br />
    Clear site data and perform hard reloads with a single click.
  </p>
</div>

<br/>

## 🚀 What is CleanCache?

CleanCache is the ultimate tool for Web Developers, QA Testers, and Privacy Enthusiasts. 
Ever found yourself frustrated because a website wouldn't update after you changed the code? Or maybe you just want to completely wipe a site's cookies and local storage without losing your data on *other* sites?

With **CleanCache**, you can instantly wipe out Cache, Cookies, LocalStorage, IndexedDB, and Service Workers for the **current tab**, and automatically hard-reload the page. 

## ⚡ Key Features

- **🎯 Precision Cleaning:** Clear data *only* for the site you are currently on. No more signing out of every website just to fix one!
- **🎨 Premium Interface:** Enjoy a beautifully crafted, glassmorphic UI with a sleek **Dark Mode**.
- **⌨️ Keyboard Shortcuts:** Hit `Alt + Shift + X` to instantly wipe and reload the current site.
- **🛡️ Protected Sites:** Add domains like `mybank.com` to your protected list to prevent accidental wipe-outs.
- **⚙️ Custom Presets:** Choose what gets deleted. Want to keep Cookies but delete LocalStorage and Cache? You got it.

---

## 🛠️ How It Works

Under the hood, CleanCache utilizes modern **Manifest V3** browser extension APIs to surgically remove data.

1. **You Click the Button** (or press the shortcut).
2. CleanCache identifies the exact domain you are currently browsing.
3. It checks your **Cleanup Preset** to see exactly which data types you want to destroy.
4. It commands the browser's internal engine to flush the specific HTTP Cache, Service Workers, and Storage layers.
5. Finally, it forces a **Hard Reload** (`bypassCache: true`), ensuring the browser fetches completely fresh files from the server.

---

## 💻 How to Install on Your Device

Since the extension is currently in beta and preparing for store releases, you can install it manually in less than a minute!

### For Chromium Browsers (Chrome, Edge, Brave, Opera)
1. **Download the code:** Click the green **`<> Code`** button at the top of this repository and select **Download ZIP**. Extract it to a folder.
2. **Open Extensions Page:** 
   - Chrome: Type `chrome://extensions` in your address bar.
   - Edge: Type `edge://extensions`.
3. **Enable Developer Mode:** Toggle the "Developer mode" switch in the top right corner.
4. **Load the Extension:** Click the **Load unpacked** button in the top left.
5. **Select the Folder:** Browse to the folder you extracted, and select the `dist/chrome` (or `dist/edge`) folder inside it.
6. 🎉 **Done!** Pin CleanCache to your toolbar for easy access.

### For Firefox
1. **Download the code** (same as step 1 above).
2. Open `about:debugging` in your Firefox address bar.
3. Click on **This Firefox** on the left menu.
4. Click the **Load Temporary Add-on...** button.
5. Select the `manifest.json` file located inside the `dist/firefox` folder.

> **Note:** Firefox temporary add-ons are removed when you restart the browser. A permanent store release is coming soon!

---

## 🔒 Privacy First

We take your privacy seriously. **CleanCache is completely offline.**

- **❌ No Servers:** We don't have servers. Your data never leaves your computer.
- **❌ No Tracking:** We don't log the URLs you visit or the sites you clean. 
- **❌ No Analytics:** Zero telemetry or usage tracking.
- **✅ 100% Local:** All your presets, stats, and protected sites are stored directly in your browser's secure local storage.

---

<div align="center">
  <p>Built with ❤️ by <a href="https://github.com/YasinCaldiran">Mehmet Yasin Çaldıran</a></p>
</div>
