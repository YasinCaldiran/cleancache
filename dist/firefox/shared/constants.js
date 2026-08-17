

export const BRAND = {
  NAME: 'CleanCache',
  SLOGAN: 'Clear. Reload. Start fresh.',
  VERSION: '1.0.0',
  REPO: 'https://github.com/mehmet-yasin-caldiran/cleancache',
  AUTHOR: 'Mehmet Yasin Çaldıran',
};

export const DATA_TYPES = Object.freeze({
  CACHE: 'cache',
  CACHE_STORAGE: 'cacheStorage',
  LOCAL_STORAGE: 'localStorage',
  INDEXEDDB: 'indexedDB',
  SERVICE_WORKERS: 'serviceWorkers',
  COOKIES: 'cookies',
  HISTORY: 'history',
  DOWNLOADS: 'downloads',
  FORM_DATA: 'formData',
});

export const DANGER_LEVELS = Object.freeze({
  SAFE: 'safe',
  MEDIUM: 'medium',
  HIGH: 'high',
});

export const DATA_TYPE_META = Object.freeze({
  [DATA_TYPES.CACHE]: {
    label: 'HTTP Cache',
    description: 'Browser-level HTTP response cache',
    danger: DANGER_LEVELS.SAFE,
  },
  [DATA_TYPES.CACHE_STORAGE]: {
    label: 'Cache Storage',
    description: 'Service Worker / Cache API storage',
    danger: DANGER_LEVELS.SAFE,
  },
  [DATA_TYPES.LOCAL_STORAGE]: {
    label: 'Local Storage',
    description: 'localStorage and sessionStorage',
    danger: DANGER_LEVELS.MEDIUM,
  },
  [DATA_TYPES.INDEXEDDB]: {
    label: 'IndexedDB',
    description: 'Structured browser database storage',
    danger: DANGER_LEVELS.MEDIUM,
  },
  [DATA_TYPES.SERVICE_WORKERS]: {
    label: 'Service Workers',
    description: 'Registered service worker scripts',
    danger: DANGER_LEVELS.MEDIUM,
  },
  [DATA_TYPES.COOKIES]: {
    label: 'Cookies',
    description: 'Site authentication and session cookies — may sign you out',
    danger: DANGER_LEVELS.HIGH,
  },
  [DATA_TYPES.HISTORY]: {
    label: 'Browsing History',
    description: 'Browser navigation history',
    danger: DANGER_LEVELS.HIGH,
  },
  [DATA_TYPES.DOWNLOADS]: {
    label: 'Download History',
    description: 'List of downloads (not the files themselves)',
    danger: DANGER_LEVELS.HIGH,
  },
  [DATA_TYPES.FORM_DATA]: {
    label: 'Form Data',
    description: 'Autofill and form auto-complete data',
    danger: DANGER_LEVELS.HIGH,
  },
});

export const PRESET_IDS = Object.freeze({
  QUICK_REFRESH: 'quick-refresh',
  DEVELOPER_RESET: 'developer-reset',
  CLEAN_CACHE: 'site-reset',
  DEEP_RESET: 'deep-reset',
  BROWSER_CACHE: 'browser-cache',
  CUSTOM: 'custom',
});

export const DEFAULT_PRESETS = Object.freeze([
  {
    id: PRESET_IDS.QUICK_REFRESH,
    name: 'Quick Refresh',
    description: 'Hard reload only — no data cleared',
    dataTypes: [],
    hardReload: true,
    scope: 'site',
    builtin: true,
  },
  {
    id: PRESET_IDS.DEVELOPER_RESET,
    name: 'Developer Reset',
    description: 'Cache, storage, and service workers — ideal for PWA debugging',
    dataTypes: [
      DATA_TYPES.CACHE,
      DATA_TYPES.CACHE_STORAGE,
      DATA_TYPES.LOCAL_STORAGE,
      DATA_TYPES.INDEXEDDB,
      DATA_TYPES.SERVICE_WORKERS,
    ],
    hardReload: true,
    scope: 'site',
    builtin: true,
  },
  {
    id: PRESET_IDS.CLEAN_CACHE,
    name: 'Site Reset',
    description: 'All supported site storage except cookies',
    dataTypes: [
      DATA_TYPES.CACHE_STORAGE,
      DATA_TYPES.LOCAL_STORAGE,
      DATA_TYPES.INDEXEDDB,
      DATA_TYPES.SERVICE_WORKERS,
    ],
    hardReload: true,
    scope: 'site',
    builtin: true,
  },
  {
    id: PRESET_IDS.DEEP_RESET,
    name: 'Deep Reset',
    description: 'All supported site data including cookies — may sign you out',
    dataTypes: [
      DATA_TYPES.CACHE,
      DATA_TYPES.CACHE_STORAGE,
      DATA_TYPES.LOCAL_STORAGE,
      DATA_TYPES.INDEXEDDB,
      DATA_TYPES.SERVICE_WORKERS,
      DATA_TYPES.COOKIES,
    ],
    hardReload: true,
    scope: 'site',
    builtin: true,
  },
  {
    id: PRESET_IDS.BROWSER_CACHE,
    name: 'Browser Cache',
    description: 'Clear global browser HTTP cache',
    dataTypes: [DATA_TYPES.CACHE],
    hardReload: false,
    scope: 'global',
    builtin: true,
  },
]);

export const TIME_RANGES = Object.freeze({
  LAST_15_MIN: { id: 'last15min', label: 'Last 15 minutes', ms: 15 * 60 * 1000 },
  LAST_HOUR: { id: 'lastHour', label: 'Last hour', ms: 60 * 60 * 1000 },
  LAST_24H: { id: 'last24h', label: 'Last 24 hours', ms: 24 * 60 * 60 * 1000 },
  LAST_7D: { id: 'last7d', label: 'Last 7 days', ms: 7 * 24 * 60 * 60 * 1000 },
  LAST_4W: { id: 'last4w', label: 'Last 4 weeks', ms: 28 * 24 * 60 * 60 * 1000 },
  ALL_TIME: { id: 'allTime', label: 'All time', ms: null },
});

export const THEMES = Object.freeze({
  SYSTEM: 'system',
  LIGHT: 'light',
  DARK: 'dark',
});

export const STORAGE_KEYS = Object.freeze({
  SETTINGS: 'sr_settings',
  PROTECTED_SITES: 'sr_protected',
  CUSTOM_PRESETS: 'sr_custom_presets',
  STATS: 'sr_stats',
});

export const DEFAULT_SETTINGS = Object.freeze({
  theme: THEMES.SYSTEM,
  defaultPresetId: PRESET_IDS.DEVELOPER_RESET,
  statsEnabled: true,
  contextMenuEnabled: true,
  
  browserCleanup: {
    cache: true,
    cookies: false,
    history: false,
    downloads: false,
    formData: false,
    timeRange: 'last24h',
  },
});

export const PROTECTED_PROTOCOLS = new Set([
  'chrome:',
  'chrome-extension:',
  'chrome-devtools:',
  'edge:',
  'brave:',
  'opera:',
  'moz-extension:',
  'safari-extension:',
  'safari-web-extension:',
  'about:',
  'data:',
  'javascript:',
  'view-source:',
  'devtools:',
  'file:',
]);

export const ACTIONS = Object.freeze({
  GET_CAPABILITIES: 'getCapabilities',
  HARD_RELOAD: 'hardReload',
  CLEAN_CACHE: 'cleanCache',
  BROWSER_CLEANUP: 'browserCleanup',
  GET_ACTIVE_TAB_INFO: 'getActiveTabInfo',
});
