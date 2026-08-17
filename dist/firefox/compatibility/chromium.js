

export function isServiceWorkerContext() {
  return typeof ServiceWorkerGlobalScope !== 'undefined' &&
    globalThis instanceof ServiceWorkerGlobalScope;
}

export function buildChromiumOriginOptions(origin, since = 0) {
  return {
    since,
    origins: [origin],
  };
}

export const CHROMIUM_SCOPED_DATA_MAP = Object.freeze({
  cache: 'cache',
  cacheStorage: 'cacheStorage',
  localStorage: 'localStorage',
  indexedDB: 'indexedDB',
  cookies: 'cookies',
  serviceWorkers: null, 
});

export const CHROMIUM_GLOBAL_DATA_MAP = Object.freeze({
  cache: 'cache',
  cacheStorage: 'cacheStorage',
  localStorage: 'localStorage',
  indexedDB: 'indexedDB',
  cookies: 'cookies',
  history: 'history',
  downloads: 'downloads',
  formData: 'formData',
  serviceWorkers: null, 
});
