

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

const DATA_TYPES = {
  CACHE: 'cache', CACHE_STORAGE: 'cacheStorage', LOCAL_STORAGE: 'localStorage',
  INDEXEDDB: 'indexedDB', SERVICE_WORKERS: 'serviceWorkers', COOKIES: 'cookies',
  HISTORY: 'history', DOWNLOADS: 'downloads', FORM_DATA: 'formData',
};

const DANGER_LEVELS = { SAFE: 'safe', MEDIUM: 'medium', HIGH: 'high' };

const DATA_TYPE_META = {
  [DATA_TYPES.CACHE]:           { label: 'HTTP Cache',     danger: DANGER_LEVELS.SAFE },
  [DATA_TYPES.CACHE_STORAGE]:   { label: 'Cache Storage',  danger: DANGER_LEVELS.SAFE },
  [DATA_TYPES.LOCAL_STORAGE]:   { label: 'Local Storage',  danger: DANGER_LEVELS.MEDIUM },
  [DATA_TYPES.INDEXEDDB]:       { label: 'IndexedDB',      danger: DANGER_LEVELS.MEDIUM },
  [DATA_TYPES.SERVICE_WORKERS]: { label: 'Service Workers',danger: DANGER_LEVELS.MEDIUM },
  [DATA_TYPES.COOKIES]:         { label: 'Cookies',        danger: DANGER_LEVELS.HIGH },
  [DATA_TYPES.HISTORY]:         { label: 'Browsing History',danger: DANGER_LEVELS.HIGH },
  [DATA_TYPES.DOWNLOADS]:       { label: 'Download History',danger: DANGER_LEVELS.HIGH },
  [DATA_TYPES.FORM_DATA]:       { label: 'Form Data',      danger: DANGER_LEVELS.HIGH },
};

const PRESET_IDS = {
  QUICK_REFRESH: 'quick-refresh',
  DEVELOPER_RESET: 'developer-reset',
  CLEAN_CACHE: 'site-reset',
  DEEP_RESET: 'deep-reset',
  BROWSER_CACHE: 'browser-cache',
  CUSTOM: 'custom',
};

const DEFAULT_PRESETS = [
  {
    id: PRESET_IDS.QUICK_REFRESH,
    name: 'Quick Refresh',
    dataTypes: [],
    hardReload: true,
    scope: 'site',
    builtin: true,
  },
  {
    id: PRESET_IDS.DEVELOPER_RESET,
    name: 'Developer Reset',
    dataTypes: [
      DATA_TYPES.CACHE, DATA_TYPES.CACHE_STORAGE, DATA_TYPES.LOCAL_STORAGE,
      DATA_TYPES.INDEXEDDB, DATA_TYPES.SERVICE_WORKERS,
    ],
    hardReload: true,
    scope: 'site',
    builtin: true,
  },
  {
    id: PRESET_IDS.CLEAN_CACHE,
    name: 'Site Reset',
    dataTypes: [
      DATA_TYPES.CACHE_STORAGE, DATA_TYPES.LOCAL_STORAGE,
      DATA_TYPES.INDEXEDDB, DATA_TYPES.SERVICE_WORKERS,
    ],
    hardReload: true,
    scope: 'site',
    builtin: true,
  },
  {
    id: PRESET_IDS.DEEP_RESET,
    name: 'Deep Reset',
    dataTypes: [
      DATA_TYPES.CACHE, DATA_TYPES.CACHE_STORAGE, DATA_TYPES.LOCAL_STORAGE,
      DATA_TYPES.INDEXEDDB, DATA_TYPES.SERVICE_WORKERS, DATA_TYPES.COOKIES,
    ],
    hardReload: true,
    scope: 'site',
    builtin: true,
  },
  {
    id: PRESET_IDS.BROWSER_CACHE,
    name: 'Browser Cache',
    dataTypes: [DATA_TYPES.CACHE],
    hardReload: false,
    scope: 'global',
    builtin: true,
  },
];

const TIME_RANGES = {
  LAST_15_MIN: { id: 'last15min', label: 'Last 15 minutes', ms: 15 * 60 * 1000 },
  LAST_HOUR:   { id: 'lastHour',  label: 'Last hour',       ms: 60 * 60 * 1000 },
  LAST_24H:    { id: 'last24h',   label: 'Last 24 hours',   ms: 24 * 60 * 60 * 1000 },
  LAST_7D:     { id: 'last7d',    label: 'Last 7 days',     ms: 7 * 24 * 60 * 60 * 1000 },
  LAST_4W:     { id: 'last4w',    label: 'Last 4 weeks',    ms: 28 * 24 * 60 * 60 * 1000 },
  ALL_TIME:    { id: 'allTime',   label: 'All time',        ms: null },
};

function resolvePreset(presetId, customPresets = []) {
  const builtin = DEFAULT_PRESETS.find((p) => p.id === presetId);
  if (builtin) return builtin;
  return customPresets.find((p) => p.id === presetId) ?? null;
}

function timeRangeToSince(ms) {
  if (ms === null) return 0;
  return Date.now() - ms;
}

describe('Preset resolution', () => {
  test('resolves quick-refresh preset', () => {
    const p = resolvePreset(PRESET_IDS.QUICK_REFRESH);
    assert.ok(p);
    assert.equal(p.name, 'Quick Refresh');
    assert.deepEqual(p.dataTypes, []);
  });

  test('resolves developer-reset preset', () => {
    const p = resolvePreset(PRESET_IDS.DEVELOPER_RESET);
    assert.ok(p);
    assert.ok(p.dataTypes.includes(DATA_TYPES.CACHE));
    assert.ok(p.dataTypes.includes(DATA_TYPES.LOCAL_STORAGE));
    assert.ok(!p.dataTypes.includes(DATA_TYPES.COOKIES));
  });

  test('resolves deep-reset preset (includes cookies)', () => {
    const p = resolvePreset(PRESET_IDS.DEEP_RESET);
    assert.ok(p);
    assert.ok(p.dataTypes.includes(DATA_TYPES.COOKIES));
  });

  test('returns null for unknown preset', () => {
    const p = resolvePreset('nonexistent-preset');
    assert.equal(p, null);
  });

  test('resolves custom preset from user list', () => {
    const custom = [{ id: 'my-preset', name: 'My Preset', dataTypes: [DATA_TYPES.CACHE] }];
    const p = resolvePreset('my-preset', custom);
    assert.ok(p);
    assert.equal(p.name, 'My Preset');
  });

  test('built-in takes priority over same-id custom', () => {
    const custom = [{ id: PRESET_IDS.DEVELOPER_RESET, name: 'Fake', dataTypes: [] }];
    const p = resolvePreset(PRESET_IDS.DEVELOPER_RESET, custom);
    assert.equal(p.name, 'Developer Reset');
  });
});

describe('Danger level classification', () => {
  test('cache is SAFE', () => {
    assert.equal(DATA_TYPE_META[DATA_TYPES.CACHE].danger, DANGER_LEVELS.SAFE);
  });

  test('cache storage is SAFE', () => {
    assert.equal(DATA_TYPE_META[DATA_TYPES.CACHE_STORAGE].danger, DANGER_LEVELS.SAFE);
  });

  test('local storage is MEDIUM', () => {
    assert.equal(DATA_TYPE_META[DATA_TYPES.LOCAL_STORAGE].danger, DANGER_LEVELS.MEDIUM);
  });

  test('IndexedDB is MEDIUM', () => {
    assert.equal(DATA_TYPE_META[DATA_TYPES.INDEXEDDB].danger, DANGER_LEVELS.MEDIUM);
  });

  test('service workers is MEDIUM', () => {
    assert.equal(DATA_TYPE_META[DATA_TYPES.SERVICE_WORKERS].danger, DANGER_LEVELS.MEDIUM);
  });

  test('cookies is HIGH', () => {
    assert.equal(DATA_TYPE_META[DATA_TYPES.COOKIES].danger, DANGER_LEVELS.HIGH);
  });

  test('browsing history is HIGH', () => {
    assert.equal(DATA_TYPE_META[DATA_TYPES.HISTORY].danger, DANGER_LEVELS.HIGH);
  });

  test('form data is HIGH', () => {
    assert.equal(DATA_TYPE_META[DATA_TYPES.FORM_DATA].danger, DANGER_LEVELS.HIGH);
  });

  test('developer reset preset has no HIGH danger types', () => {
    const preset = resolvePreset(PRESET_IDS.DEVELOPER_RESET);
    const hasHigh = preset.dataTypes.some(
      (t) => DATA_TYPE_META[t]?.danger === DANGER_LEVELS.HIGH
    );
    assert.equal(hasHigh, false);
  });

  test('deep reset preset has HIGH danger types', () => {
    const preset = resolvePreset(PRESET_IDS.DEEP_RESET);
    const hasHigh = preset.dataTypes.some(
      (t) => DATA_TYPE_META[t]?.danger === DANGER_LEVELS.HIGH
    );
    assert.equal(hasHigh, true);
  });
});

describe('Time range calculations', () => {
  test('allTime returns 0 (epoch)', () => {
    assert.equal(timeRangeToSince(null), 0);
  });

  test('lastHour returns approximately 1 hour ago', () => {
    const since = timeRangeToSince(TIME_RANGES.LAST_HOUR.ms);
    const delta = Date.now() - since;
    const tolerance = 100; 
    assert.ok(Math.abs(delta - 60 * 60 * 1000) < tolerance);
  });

  test('last24h returns approximately 24 hours ago', () => {
    const since = timeRangeToSince(TIME_RANGES.LAST_24H.ms);
    const delta = Date.now() - since;
    assert.ok(Math.abs(delta - 24 * 60 * 60 * 1000) < 100);
  });

  test('last7d returns approximately 7 days ago', () => {
    const since = timeRangeToSince(TIME_RANGES.LAST_7D.ms);
    const delta = Date.now() - since;
    assert.ok(Math.abs(delta - 7 * 24 * 60 * 60 * 1000) < 100);
  });

  test('time range IDs are unique', () => {
    const ids = Object.values(TIME_RANGES).map((r) => r.id);
    const unique = new Set(ids);
    assert.equal(ids.length, unique.size);
  });
});

describe('Default presets integrity', () => {
  test('all preset IDs are unique', () => {
    const ids = DEFAULT_PRESETS.map((p) => p.id);
    const unique = new Set(ids);
    assert.equal(ids.length, unique.size);
  });

  test('all data types in presets are defined in DATA_TYPES', () => {
    const validTypes = new Set(Object.values(DATA_TYPES));
    for (const preset of DEFAULT_PRESETS) {
      for (const type of preset.dataTypes) {
        assert.ok(validTypes.has(type), `Unknown data type: ${type} in preset ${preset.id}`);
      }
    }
  });

  test('quick-refresh has no data types', () => {
    const preset = resolvePreset(PRESET_IDS.QUICK_REFRESH);
    assert.equal(preset.dataTypes.length, 0);
  });

  test('browser-cache is global scope', () => {
    const preset = resolvePreset(PRESET_IDS.BROWSER_CACHE);
    assert.equal(preset.scope, 'global');
  });

  test('site-reset is site scope', () => {
    const preset = resolvePreset(PRESET_IDS.CLEAN_CACHE);
    assert.equal(preset.scope, 'site');
  });
});
