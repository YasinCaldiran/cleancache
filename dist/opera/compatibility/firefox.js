

export function buildFirefoxGlobalOptions(since = 0) {
  return { since };
}

export function buildFirefoxOriginOptions(origin, since = 0) {
  return { since, origins: [origin] };
}

export const FIREFOX_DATA_MAP = Object.freeze({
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

export const FIREFOX_CACHE_GLOBAL_NOTE =
  'Firefox clears the entire browser cache. Per-site HTTP cache removal is not supported in Firefox.';
