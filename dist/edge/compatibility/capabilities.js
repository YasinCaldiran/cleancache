

import { api } from './api.js';

function detectEngine() {
  try {
    const ua = navigator.userAgent;
    if (typeof browser !== 'undefined' && ua.includes('Firefox')) return 'firefox';
    if (typeof browser !== 'undefined' && ua.includes('Safari') && !ua.includes('Chrome')) return 'safari';
    if (typeof chrome !== 'undefined') return 'chromium';
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

export async function detectCapabilities() {
  const engine = detectEngine();
  const hasBrowsingData = Boolean(api.browsingData?.remove);
  const hasCookies = Boolean(api.cookies?.getAll);
  const hasScripting = Boolean(api.scripting?.executeScript);
  const hasContextMenus = Boolean(api.contextMenus?.create);
  const hasCommands = Boolean(api.commands?.getAll);
  const hasPermissions = Boolean(api.permissions?.request);

  
  
  const hardReload = Boolean(api.tabs?.reload);

  
  
  
  
  
  
  
  
  
  
  
  const siteHttpCache = hasBrowsingData && engine === 'chromium';

  
  
  const globalCache = hasBrowsingData;

  
  
  
  const siteCookies = hasCookies;

  
  
  
  
  const siteLocalStorage = hasBrowsingData;
  const siteIndexedDB = hasBrowsingData;

  
  
  
  
  const siteCacheStorage = hasBrowsingData || hasScripting;

  
  
  
  const siteServiceWorkers = hasScripting;

  
  const globalCookies = hasBrowsingData;
  const browsingHistory = hasBrowsingData && Boolean(api.browsingData?.removeHistory);
  const downloadHistory = hasBrowsingData && Boolean(api.browsingData?.removeDownloads);
  const formData = hasBrowsingData && Boolean(api.browsingData?.removeFormData);

  
  
  const firefoxCacheNote = engine === 'firefox'
    ? 'Firefox clears the entire browser cache when cache cleanup is requested. Per-site HTTP cache removal is not supported.'
    : null;

  const capabilities = Object.freeze({
    engine,

    
    hardReload,
    siteHttpCache,
    siteCookies,
    siteLocalStorage,
    siteIndexedDB,
    siteCacheStorage,
    siteServiceWorkers,

    
    globalCache,
    globalCookies,
    browsingHistory,
    downloadHistory,
    formData,

    
    contextMenus: hasContextMenus,
    commands: hasCommands,
    permissions: hasPermissions,
    scripting: hasScripting,

    
    notes: {
      firefoxCacheNote,
      siteHttpCacheLimited: !siteHttpCache && hasBrowsingData,
    },
  });

  return capabilities;
}
