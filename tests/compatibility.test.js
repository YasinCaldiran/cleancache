

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

function createPromiseBrowserMock(overrides = {}) {
  return {
    runtime: { lastError: null, onMessage: { addListener: () => {} }, onInstalled: { addListener: () => {} }, sendMessage: async () => {} },
    tabs: {
      query: async (opts) => [{ id: 1, url: 'https://example.com', title: 'Example' }],
      reload: async (tabId, opts) => undefined,
      ...overrides.tabs,
    },
    storage: {
      local: {
        get: async (keys) => ({}),
        set: async (items) => undefined,
        ...overrides.storageLocal,
      },
    },
    browsingData: {
      remove: async (opts, types) => undefined,
      removeCache: async (opts) => undefined,
      ...overrides.browsingData,
    },
    cookies: {
      getAll: async (opts) => [],
      remove: async (opts) => undefined,
      ...overrides.cookies,
    },
    scripting: {
      executeScript: async (opts) => [{ result: { cleared: 0 } }],
      ...overrides.scripting,
    },
    contextMenus: { create: () => {}, removeAll: async () => {} },
    commands: { onCommand: { addListener: () => {} } },
    permissions: {
      request: async () => true,
      contains: async () => false,
      ...overrides.permissions,
    },
  };
}

function createCallbackChromeMock(overrides = {}) {
  let lastError = null;

  const setLastError = (err) => { lastError = err; };
  const clearLastError = () => { lastError = null; };

  return {
    _setLastError: setLastError,
    _clearLastError: clearLastError,
    runtime: {
      get lastError() { return lastError; },
      onMessage: { addListener: () => {} },
      onInstalled: { addListener: () => {} },
    },
    tabs: {
      query: (opts, callback) => {
        clearLastError();
        setTimeout(() => callback([{ id: 1, url: 'https://example.com' }]), 0);
      },
      reload: (tabId, opts, callback) => {
        clearLastError();
        if (callback) setTimeout(() => callback(), 0);
      },
      ...overrides.tabs,
    },
    storage: {
      local: {
        get: (keys, callback) => {
          clearLastError();
          setTimeout(() => callback({}), 0);
        },
        set: (items, callback) => {
          clearLastError();
          if (callback) setTimeout(() => callback(), 0);
        },
      },
    },
    browsingData: {
      remove: (opts, types, callback) => {
        clearLastError();
        if (callback) setTimeout(() => callback(), 0);
      },
    },
    cookies: {
      getAll: (opts, callback) => {
        clearLastError();
        setTimeout(() => callback([]), 0);
      },
    },
  };
}

function promisify(fn, ctx, getLastError) {
  return (...args) =>
    new Promise((resolve, reject) => {
      fn.call(ctx, ...args, (...results) => {
        const err = getLastError();
        if (err) {
          reject(new Error(err.message ?? String(err)));
        } else {
          resolve(results.length === 1 ? results[0] : results);
        }
      });
    });
}

describe('Promise-based API (Firefox/Safari mock)', () => {
  test('tabs.query returns active tab', async () => {
    const mock = createPromiseBrowserMock();
    const tabs = await mock.tabs.query({ active: true, currentWindow: true });
    assert.ok(Array.isArray(tabs));
    assert.equal(tabs[0].url, 'https://example.com');
  });

  test('tabs.reload resolves without error', async () => {
    const mock = createPromiseBrowserMock();
    await assert.doesNotReject(mock.tabs.reload(1, { bypassCache: true }));
  });

  test('storage.local.get returns object', async () => {
    const mock = createPromiseBrowserMock();
    const result = await mock.storage.local.get(['key']);
    assert.ok(typeof result === 'object');
  });

  test('browsingData.remove resolves', async () => {
    const mock = createPromiseBrowserMock();
    await assert.doesNotReject(mock.browsingData.remove({ since: 0 }, { cache: true }));
  });

  test('cookies.getAll returns array', async () => {
    const mock = createPromiseBrowserMock();
    const cookies = await mock.cookies.getAll({ domain: 'example.com' });
    assert.ok(Array.isArray(cookies));
  });
});

describe('Callback-based API promisification (Chrome mock)', () => {
  test('promisified tabs.query resolves with tabs array', async () => {
    const mock = createCallbackChromeMock();
    const fn = promisify(mock.tabs.query, mock.tabs, () => mock.runtime.lastError);
    const tabs = await fn({ active: true, currentWindow: true });
    assert.ok(Array.isArray(tabs));
    assert.equal(tabs[0].url, 'https://example.com');
  });

  test('promisified tabs.reload resolves', async () => {
    const mock = createCallbackChromeMock();
    const fn = promisify(mock.tabs.reload, mock.tabs, () => mock.runtime.lastError);
    await assert.doesNotReject(fn(1, { bypassCache: true }));
  });

  test('lastError causes rejection', async () => {
    const mock = createCallbackChromeMock({
      tabs: {
        query: (opts, callback) => {
          mock._setLastError({ message: 'Tab not found' });
          setTimeout(() => callback([]), 0);
        },
      },
    });
    const fn = promisify(mock.tabs.query, mock.tabs, () => mock.runtime.lastError);
    await assert.rejects(fn({ active: true }), /Tab not found/);
  });
});

describe('Capability detection logic', () => {
  

  function detectCaps(mockApi, engine = 'chromium') {
    const hasBrowsingData = Boolean(mockApi.browsingData?.remove);
    const hasCookies = Boolean(mockApi.cookies?.getAll);
    const hasScripting = Boolean(mockApi.scripting?.executeScript);
    const hasContextMenus = Boolean(mockApi.contextMenus?.create);
    const hasCommands = Boolean(mockApi.commands?.onCommand);

    const hardReload = Boolean(mockApi.tabs?.reload);
    const siteHttpCache = hasBrowsingData && engine === 'chromium';
    const globalCache = hasBrowsingData;
    const siteCookies = hasCookies;
    const siteLocalStorage = hasBrowsingData;
    const siteIndexedDB = hasBrowsingData;
    const siteCacheStorage = hasBrowsingData || hasScripting;
    const siteServiceWorkers = hasScripting;
    const globalCookies = hasBrowsingData;

    return {
      engine, hardReload, siteHttpCache, globalCache,
      siteCookies, siteLocalStorage, siteIndexedDB,
      siteCacheStorage, siteServiceWorkers, globalCookies,
      contextMenus: hasContextMenus,
    };
  }

  test('Chromium full API: siteHttpCache = true', () => {
    const mock = createPromiseBrowserMock();
    const caps = detectCaps(mock, 'chromium');
    assert.equal(caps.siteHttpCache, true);
  });

  test('Firefox engine: siteHttpCache = false (known limitation)', () => {
    const mock = createPromiseBrowserMock();
    const caps = detectCaps(mock, 'firefox');
    assert.equal(caps.siteHttpCache, false);
    
    assert.equal(caps.globalCache, true);
  });

  test('Safari engine: siteHttpCache = false', () => {
    const mock = createPromiseBrowserMock();
    const caps = detectCaps(mock, 'safari');
    assert.equal(caps.siteHttpCache, false);
  });

  test('No browsingData API: globalCache = false', () => {
    const mock = createPromiseBrowserMock();
    delete mock.browsingData;
    const caps = detectCaps(mock, 'chromium');
    assert.equal(caps.globalCache, false);
    assert.equal(caps.siteLocalStorage, false);
  });

  test('No cookies API: siteCookies = false', () => {
    const mock = createPromiseBrowserMock();
    delete mock.cookies;
    const caps = detectCaps(mock, 'chromium');
    assert.equal(caps.siteCookies, false);
  });

  test('With scripting: siteServiceWorkers = true', () => {
    const mock = createPromiseBrowserMock();
    const caps = detectCaps(mock, 'chromium');
    assert.equal(caps.siteServiceWorkers, true);
  });

  test('No scripting: siteServiceWorkers = false', () => {
    const mock = createPromiseBrowserMock();
    delete mock.scripting;
    const caps = detectCaps(mock, 'chromium');
    assert.equal(caps.siteServiceWorkers, false);
  });

  test('Minimal API (only tabs): hardReload = true, all others = false', () => {
    const minimalMock = {
      tabs: { reload: async () => {}, query: async () => [] },
      runtime: { lastError: null },
    };
    const caps = detectCaps(minimalMock, 'chromium');
    assert.equal(caps.hardReload, true);
    assert.equal(caps.globalCache, false);
    assert.equal(caps.siteCookies, false);
    assert.equal(caps.siteServiceWorkers, false);
  });
});

describe('API null safety', () => {
  test('null browsingData does not throw', () => {
    const mock = createPromiseBrowserMock();
    mock.browsingData = null;
    assert.doesNotThrow(() => {
      const has = Boolean(mock.browsingData?.remove);
      assert.equal(has, false);
    });
  });

  test('null cookies does not throw', () => {
    const mock = createPromiseBrowserMock();
    mock.cookies = null;
    assert.doesNotThrow(() => {
      const has = Boolean(mock.cookies?.getAll);
      assert.equal(has, false);
    });
  });

  test('undefined scripting does not throw', () => {
    assert.doesNotThrow(() => {
      const mock = { scripting: undefined };
      const has = Boolean(mock.scripting?.executeScript);
      assert.equal(has, false);
    });
  });
});
