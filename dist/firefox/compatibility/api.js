

const _raw = (typeof browser !== 'undefined' && browser?.runtime)
  ? browser
  : (typeof chrome !== 'undefined' && chrome?.runtime)
    ? chrome
    : null;

if (!_raw) {
  console.warn('[CleanCache] No browser extension API found.');
}

const _isPromiseBased = (() => {
  if (!_raw) return false;
  
  if (typeof globalThis.browser !== 'undefined' && globalThis.browser?.runtime) {
    return true;
  }
  return false;
})();

function _promisify(fn, ctx) {
  return (...args) =>
    new Promise((resolve, reject) => {
      fn.call(ctx, ...args, (...results) => {
        const err = _raw.runtime?.lastError;
        if (err) {
          reject(new Error(err.message ?? String(err)));
        } else {
          
          resolve(results.length === 1 ? results[0] : results);
        }
      });
    });
}

function _wrapNamespace(ns) {
  if (!ns) return null;
  if (_isPromiseBased) return ns;

  
  return new Proxy(ns, {
    get(target, prop) {
      const val = target[prop];
      if (typeof val === 'function') {
        return _promisify(val, target);
      }
      
      if (val && typeof val === 'object') {
        return _wrapNamespace(val);
      }
      return val;
    },
  });
}

export const api = {
  
  tabs: _wrapNamespace(_raw?.tabs),

  
  storage: {
    local: _wrapNamespace(_raw?.storage?.local),
    session: _wrapNamespace(_raw?.storage?.session),
  },

  
  browsingData: _wrapNamespace(_raw?.browsingData),

  
  cookies: _wrapNamespace(_raw?.cookies),

  
  scripting: _wrapNamespace(_raw?.scripting),

  
  runtime: _raw?.runtime,

  
  contextMenus: _wrapNamespace(_raw?.contextMenus),

  
  commands: _wrapNamespace(_raw?.commands),

  
  permissions: _wrapNamespace(_raw?.permissions),

  
  _raw,
  _isPromiseBased,
};

export async function getActiveTab() {
  try {
    const tabs = await api.tabs.query({ active: true, currentWindow: true });
    return tabs?.[0] ?? null;
  } catch {
    return null;
  }
}

export async function reloadTab(tabId) {
  await api.tabs.reload(tabId, { bypassCache: true });
}

export async function requestHostPermission(origins) {
  if (!api.permissions?.request) return false;
  try {
    return await api.permissions.request({ origins });
  } catch {
    return false;
  }
}

export async function hasHostPermission(origin) {
  if (!api.permissions?.contains) return false;
  try {
    return await api.permissions.contains({
      origins: [`${origin}/*`],
    });
  } catch {
    return false;
  }
}

export async function sendMessage(message) {
  return new Promise((resolve, reject) => {
    try {
      const sendFn = _isPromiseBased
        ? () => _raw.runtime.sendMessage(message).then(resolve).catch(reject)
        : () => _raw.runtime.sendMessage(message, (response) => {
            const err = _raw.runtime.lastError;
            if (err) reject(new Error(err.message));
            else resolve(response);
          });
      sendFn();
    } catch (err) {
      reject(err);
    }
  });
}
