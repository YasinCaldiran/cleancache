

import { resetSite } from './site-reset.js';
import { browserCleanup, clearGlobalCache } from './browser-cleanup.js';
import { hardReload } from './hard-reload.js';
import { incrementStat, getSettings } from './storage.js';
import { validateTabUrl } from './validation.js';
import { DATA_TYPES, DEFAULT_PRESETS, PRESET_IDS } from '../shared/constants.js';

let _operationInProgress = false;

export function isOperationInProgress() {
  return _operationInProgress;
}

export function resolvePreset(presetId, customPresets = []) {
  const builtin = DEFAULT_PRESETS.find((p) => p.id === presetId);
  if (builtin) return builtin;
  return customPresets.find((p) => p.id === presetId) ?? null;
}

export async function execute(options) {
  if (_operationInProgress) {
    return { success: false, action: options.action, error: 'An operation is already in progress.', note: null };
  }

  _operationInProgress = true;

  try {
    return await _executeInternal(options);
  } finally {
    _operationInProgress = false;
  }
}

async function _executeInternal(options) {
  const { action, tab, capabilities, customPresets = [] } = options;

  
  if (action === 'hardReload') {
    if (!capabilities.hardReload) {
      return { success: false, action, error: 'Hard reload not supported in this browser.', note: null };
    }
    const result = await hardReload(tab.id);
    if (result.success) {
      const settings = await getSettings();
      if (settings.statsEnabled) await incrementStat('hardReloads');
    }
    return { ...result, action, reloaded: result.success, note: null };
  }

  
  if (action === 'clearCache') {
    if (!capabilities.globalCache) {
      return { success: false, action, error: 'Cache cleanup not available in this browser.', note: null };
    }
    const cacheResult = await clearGlobalCache(null);
    let reloaded = false;

    if (cacheResult.success && tab?.id) {
      const reloadResult = await hardReload(tab.id);
      reloaded = reloadResult.success;
    }

    if (cacheResult.success) {
      const settings = await getSettings();
      if (settings.statsEnabled) await incrementStat('browserCleanups');
    }

    return {
      success: cacheResult.success,
      action,
      cleared: cacheResult.cleared,
      failed: cacheResult.failed,
      reloaded,
      error: cacheResult.error,
      note: capabilities.engine === 'firefox'
        ? 'Firefox cleared the entire browser cache (per-site cache not supported).'
        : null,
    };
  }

  
  if (action === 'browser') {
    const { dataTypes, timeRangeMs } = options;
    if (!dataTypes || dataTypes.length === 0) {
      return { success: false, action, error: 'No data types selected.', note: null };
    }

    const result = await browserCleanup({ dataTypes, timeRangeMs, capabilities });
    if (result.success) {
      const settings = await getSettings();
      if (settings.statsEnabled) await incrementStat('browserCleanups');
    }
    return { ...result, action, note: null };
  }

  
  if (action === 'site') {
    
    const validation = validateTabUrl(tab?.url);
    if (!validation.valid) {
      return { success: false, action, error: validation.userMessage, note: null };
    }

    
    let dataTypes = options.dataTypes;
    if (!dataTypes && options.presetId) {
      const preset = resolvePreset(options.presetId, customPresets);
      if (!preset) {
        return { success: false, action, error: `Unknown preset: ${options.presetId}`, note: null };
      }
      dataTypes = preset.dataTypes;
    }

    if (!dataTypes || dataTypes.length === 0) {
      
      if (options.doHardReload && capabilities.hardReload) {
        await hardReload(tab.id);
        const settings = await getSettings();
        if (settings.statsEnabled) await incrementStat('hardReloads');
        return { success: true, action, results: [], reloaded: true, error: null, note: null };
      }
      return { success: false, action, error: 'No data types selected.', note: null };
    }

    const resetResult = await resetSite({
      origin: validation.origin,
      hostname: validation.hostname,
      tabId: tab.id,
      dataTypes,
      since: 0,
      capabilities,
    });

    
    let reloaded = false;
    const shouldReload = options.doHardReload ?? true;
    if (shouldReload && capabilities.hardReload && tab?.id) {
      const reloadResult = await hardReload(tab.id);
      reloaded = reloadResult.success;
    }

    if (resetResult.anySuccess) {
      const settings = await getSettings();
      if (settings.statsEnabled) await incrementStat('cleanCaches');
    }

    return {
      success: resetResult.anySuccess,
      action,
      results: resetResult.results,
      reloaded,
      error: resetResult.anySuccess ? null : 'No cleanup operations succeeded.',
      note: null,
    };
  }

  return { success: false, action, error: `Unknown action: ${action}`, note: null };
}
