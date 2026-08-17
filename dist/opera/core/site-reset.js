

import { api } from '../compatibility/api.js';
import { DATA_TYPES } from '../shared/constants.js';

async function clearSiteHttpCache(origin, since = 0) {
  if (!api.browsingData?.remove) {
    return { type: DATA_TYPES.CACHE, success: false, note: null, error: 'browsingData API not available.' };
  }
  try {
    await api.browsingData.remove(
      { since, origins: [origin] },
      { cache: true }
    );
    return { type: DATA_TYPES.CACHE, success: true, note: null, error: null };
  } catch (err) {
    return { type: DATA_TYPES.CACHE, success: false, note: null, error: err.message };
  }
}

async function clearSiteCacheStorage(origin, tabId, since = 0) {
  
  if (api.browsingData?.remove) {
    try {
      await api.browsingData.remove(
        { since, origins: [origin] },
        { cacheStorage: true }
      );
      return { type: DATA_TYPES.CACHE_STORAGE, success: true, note: null, error: null };
    } catch {
      
    }
  }

  
  if (api.scripting?.executeScript && tabId) {
    try {
      const results = await api.scripting.executeScript({
        target: { tabId },
        func: async () => {
          if (!('caches' in globalThis)) return { cleared: 0 };
          const names = await caches.keys();
          await Promise.allSettled(names.map((n) => caches.delete(n)));
          return { cleared: names.length };
        },
      });
      const r = results?.[0]?.result;
      return {
        type: DATA_TYPES.CACHE_STORAGE,
        success: true,
        note: r?.cleared === 0 ? 'No cache storage entries found.' : null,
        error: null,
      };
    } catch (err) {
      return { type: DATA_TYPES.CACHE_STORAGE, success: false, note: null, error: err.message };
    }
  }

  return { type: DATA_TYPES.CACHE_STORAGE, success: false, note: null, error: 'No API available to clear Cache Storage.' };
}

async function clearSiteLocalStorage(origin, tabId, since = 0) {
  
  if (api.browsingData?.remove) {
    try {
      await api.browsingData.remove(
        { since, origins: [origin] },
        { localStorage: true }
      );
      return { type: DATA_TYPES.LOCAL_STORAGE, success: true, note: null, error: null };
    } catch {
      
    }
  }

  
  if (api.scripting?.executeScript && tabId) {
    try {
      await api.scripting.executeScript({
        target: { tabId },
        func: () => {
          try {
            localStorage.clear();
            sessionStorage.clear();
          } catch {
            
          }
        },
      });
      return { type: DATA_TYPES.LOCAL_STORAGE, success: true, note: 'Cleared via scripting injection.', error: null };
    } catch (err) {
      return { type: DATA_TYPES.LOCAL_STORAGE, success: false, note: null, error: err.message };
    }
  }

  return { type: DATA_TYPES.LOCAL_STORAGE, success: false, note: null, error: 'No API available to clear LocalStorage.' };
}

async function clearSiteIndexedDB(origin, tabId, since = 0) {
  if (api.browsingData?.remove) {
    try {
      await api.browsingData.remove(
        { since, origins: [origin] },
        { indexedDB: true }
      );
      return { type: DATA_TYPES.INDEXEDDB, success: true, note: null, error: null };
    } catch {
      
    }
  }

  
  if (api.scripting?.executeScript && tabId) {
    try {
      const results = await api.scripting.executeScript({
        target: { tabId },
        func: async () => {
          if (!indexedDB?.databases) return { deleted: 0 };
          const dbs = await indexedDB.databases();
          await Promise.allSettled(
            dbs.map(
              (db) =>
                new Promise((res, rej) => {
                  const req = indexedDB.deleteDatabase(db.name);
                  req.onsuccess = res;
                  req.onerror = rej;
                })
            )
          );
          return { deleted: dbs.length };
        },
      });
      const r = results?.[0]?.result;
      return {
        type: DATA_TYPES.INDEXEDDB,
        success: true,
        note: r?.deleted === 0 ? 'No IndexedDB databases found.' : null,
        error: null,
      };
    } catch (err) {
      return { type: DATA_TYPES.INDEXEDDB, success: false, note: null, error: err.message };
    }
  }

  return { type: DATA_TYPES.INDEXEDDB, success: false, note: null, error: 'No API available to clear IndexedDB.' };
}

async function clearSiteServiceWorkers(tabId) {
  if (!api.scripting?.executeScript || !tabId) {
    return {
      type: DATA_TYPES.SERVICE_WORKERS,
      success: false,
      note: null,
      error: 'scripting API not available — cannot unregister Service Workers.',
    };
  }

  try {
    const results = await api.scripting.executeScript({
      target: { tabId },
      func: async () => {
        if (!navigator.serviceWorker) return { unregistered: 0 };
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.allSettled(registrations.map((r) => r.unregister()));
        return { unregistered: registrations.length };
      },
    });
    const r = results?.[0]?.result;
    return {
      type: DATA_TYPES.SERVICE_WORKERS,
      success: true,
      note: r?.unregistered === 0 ? 'No Service Workers registered on this page.' : null,
      error: null,
    };
  } catch (err) {
    return { type: DATA_TYPES.SERVICE_WORKERS, success: false, note: null, error: err.message };
  }
}

async function clearSiteCookies(origin, hostname) {
  if (!api.cookies?.getAll) {
    return { type: DATA_TYPES.COOKIES, success: false, note: null, error: 'cookies API not available.' };
  }

  try {
    
    const allCookies = await api.cookies.getAll({ domain: hostname });

    if (!allCookies || allCookies.length === 0) {
      return { type: DATA_TYPES.COOKIES, success: true, note: 'No cookies found for this site.', error: null };
    }

    
    const removeResults = await Promise.allSettled(
      allCookies.map((cookie) => {
        const cookieUrl = `${cookie.secure ? 'https' : 'http'}://${cookie.domain.replace(/^\./, '')}${cookie.path}`;
        return api.cookies.remove({ url: cookieUrl, name: cookie.name });
      })
    );

    const failed = removeResults.filter((r) => r.status === 'rejected').length;
    if (failed > 0) {
      return {
        type: DATA_TYPES.COOKIES,
        success: true,
        note: `${failed} cookie(s) could not be removed (may be protected or HttpOnly via other means).`,
        error: null,
      };
    }

    return { type: DATA_TYPES.COOKIES, success: true, note: null, error: null };
  } catch (err) {
    return { type: DATA_TYPES.COOKIES, success: false, note: null, error: err.message };
  }
}

export async function resetSite(options) {
  const { origin, hostname, tabId, dataTypes, since = 0, capabilities } = options;

  const ops = [];

  for (const type of dataTypes) {
    switch (type) {
      case DATA_TYPES.CACHE:
        if (capabilities.siteHttpCache) {
          ops.push(clearSiteHttpCache(origin, since));
        } else {
          ops.push(Promise.resolve({
            type: DATA_TYPES.CACHE,
            success: false,
            note: capabilities.notes?.firefoxCacheNote
              ?? 'Site-specific HTTP cache clearing is not supported in this browser.',
            error: null,
          }));
        }
        break;

      case DATA_TYPES.CACHE_STORAGE:
        ops.push(clearSiteCacheStorage(origin, tabId, since));
        break;

      case DATA_TYPES.LOCAL_STORAGE:
        ops.push(clearSiteLocalStorage(origin, tabId, since));
        break;

      case DATA_TYPES.INDEXEDDB:
        ops.push(clearSiteIndexedDB(origin, tabId, since));
        break;

      case DATA_TYPES.SERVICE_WORKERS:
        ops.push(clearSiteServiceWorkers(tabId));
        break;

      case DATA_TYPES.COOKIES:
        ops.push(clearSiteCookies(origin, hostname));
        break;

      default:
        ops.push(Promise.resolve({
          type,
          success: false,
          note: null,
          error: `Unknown data type: ${type}`,
        }));
    }
  }

  const settled = await Promise.allSettled(ops);

  const results = settled.map((r) => {
    if (r.status === 'fulfilled') return r.value;
    return {
      type: 'unknown',
      success: false,
      note: null,
      error: r.reason?.message ?? 'Operation failed.',
    };
  });

  const anySuccess = results.some((r) => r.success);

  return { anySuccess, results };
}
