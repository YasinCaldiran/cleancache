

import { api } from '../compatibility/api.js';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../shared/constants.js';

async function storageGet(keys) {
  try {
    return await api.storage.local.get(keys);
  } catch (err) {
    console.warn('[CleanCache] storage.get failed:', err.message);
    return {};
  }
}

async function storageSet(items) {
  try {
    await api.storage.local.set(items);
  } catch (err) {
    console.warn('[CleanCache] storage.set failed:', err.message);
  }
}

export async function getSettings() {
  const result = await storageGet(STORAGE_KEYS.SETTINGS);
  const stored = result[STORAGE_KEYS.SETTINGS] ?? {};
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    browserCleanup: {
      ...DEFAULT_SETTINGS.browserCleanup,
      ...(stored.browserCleanup ?? {}),
    },
  };
}

export async function saveSettings(settings) {
  const current = await getSettings();
  await storageSet({
    [STORAGE_KEYS.SETTINGS]: { ...current, ...settings },
  });
}

export async function resetSettings() {
  await storageSet({ [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS });
}

export async function getProtectedSites() {
  const result = await storageGet(STORAGE_KEYS.PROTECTED_SITES);
  return result[STORAGE_KEYS.PROTECTED_SITES] ?? [];
}

export async function saveProtectedSites(domains) {
  await storageSet({ [STORAGE_KEYS.PROTECTED_SITES]: domains });
}

export async function addProtectedSite(domain) {
  const current = await getProtectedSites();
  if (!current.includes(domain)) {
    await saveProtectedSites([...current, domain]);
  }
}

export async function removeProtectedSite(domain) {
  const current = await getProtectedSites();
  await saveProtectedSites(current.filter((d) => d !== domain));
}

export async function getCustomPresets() {
  const result = await storageGet(STORAGE_KEYS.CUSTOM_PRESETS);
  return result[STORAGE_KEYS.CUSTOM_PRESETS] ?? [];
}

export async function saveCustomPresets(presets) {
  await storageSet({ [STORAGE_KEYS.CUSTOM_PRESETS]: presets });
}

export async function upsertCustomPreset(preset) {
  const current = await getCustomPresets();
  const idx = current.findIndex((p) => p.id === preset.id);
  if (idx >= 0) {
    current[idx] = preset;
  } else {
    current.push(preset);
  }
  await saveCustomPresets(current);
}

export async function deleteCustomPreset(id) {
  const current = await getCustomPresets();
  await saveCustomPresets(current.filter((p) => p.id !== id));
}

const DEFAULT_STATS = Object.freeze({
  hardReloads: 0,
  cleanCaches: 0,
  browserCleanups: 0,
});

export async function getStats() {
  const result = await storageGet(STORAGE_KEYS.STATS);
  return { ...DEFAULT_STATS, ...(result[STORAGE_KEYS.STATS] ?? {}) };
}

export async function incrementStat(key) {
  const stats = await getStats();
  if (key in stats) {
    stats[key] = (stats[key] ?? 0) + 1;
    await storageSet({ [STORAGE_KEYS.STATS]: stats });
  }
}

export async function resetStats() {
  await storageSet({ [STORAGE_KEYS.STATS]: DEFAULT_STATS });
}

export async function exportConfig() {
  const [settings, protectedSites, customPresets] = await Promise.all([
    getSettings(),
    getProtectedSites(),
    getCustomPresets(),
  ]);
  return {
    _version: 1,
    _exported: new Date().toISOString().split('T')[0],
    settings,
    protectedSites,
    customPresets,
  };
}

export async function importConfig(config) {
  if (!config || typeof config !== 'object') {
    return { success: false, error: 'Invalid configuration format.' };
  }
  if (config._version !== 1) {
    return { success: false, error: `Unsupported configuration version: ${config._version}` };
  }

  try {
    const ops = [];
    if (config.settings && typeof config.settings === 'object') {
      ops.push(saveSettings(config.settings));
    }
    if (Array.isArray(config.protectedSites)) {
      ops.push(saveProtectedSites(config.protectedSites.filter((d) => typeof d === 'string')));
    }
    if (Array.isArray(config.customPresets)) {
      ops.push(saveCustomPresets(config.customPresets));
    }
    await Promise.all(ops);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
