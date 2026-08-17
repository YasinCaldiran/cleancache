

import { api } from '../compatibility/api.js';
import { DATA_TYPES } from '../shared/constants.js';
import { timeRangeToSince } from '../shared/utils.js';

const DATA_TYPE_TO_BD_KEY = Object.freeze({
  [DATA_TYPES.CACHE]: 'cache',
  [DATA_TYPES.CACHE_STORAGE]: 'cacheStorage',
  [DATA_TYPES.LOCAL_STORAGE]: 'localStorage',
  [DATA_TYPES.INDEXEDDB]: 'indexedDB',
  [DATA_TYPES.COOKIES]: 'cookies',
  [DATA_TYPES.HISTORY]: 'history',
  [DATA_TYPES.DOWNLOADS]: 'downloads',
  [DATA_TYPES.FORM_DATA]: 'formData',
  [DATA_TYPES.SERVICE_WORKERS]: null, 
});

export async function browserCleanup(options) {
  const { dataTypes, timeRangeMs, capabilities } = options;

  if (!capabilities.globalCache && !capabilities.globalCookies) {
    return {
      success: false,
      cleared: [],
      failed: dataTypes,
      error: 'browsingData API not available in this browser.',
    };
  }

  if (!api.browsingData?.remove) {
    return {
      success: false,
      cleared: [],
      failed: dataTypes,
      error: 'browsingData.remove() not available.',
    };
  }

  const since = timeRangeToSince(timeRangeMs);

  
  const removalOptions = { since };

  
  const dataToRemove = {};
  const unknownTypes = [];

  for (const type of dataTypes) {
    const bdKey = DATA_TYPE_TO_BD_KEY[type];
    if (bdKey) {
      dataToRemove[bdKey] = true;
    } else {
      unknownTypes.push(type);
    }
  }

  if (Object.keys(dataToRemove).length === 0) {
    return {
      success: false,
      cleared: [],
      failed: dataTypes,
      error: 'No supported data types selected.',
    };
  }

  try {
    await api.browsingData.remove(removalOptions, dataToRemove);

    const cleared = dataTypes.filter((t) => DATA_TYPE_TO_BD_KEY[t] !== null);
    const failed = [
      ...dataTypes.filter((t) => DATA_TYPE_TO_BD_KEY[t] === null),
      ...unknownTypes,
    ];

    return { success: true, cleared, failed };
  } catch (err) {
    return {
      success: false,
      cleared: [],
      failed: dataTypes,
      error: err.message ?? 'Browser cleanup failed.',
    };
  }
}

export async function clearGlobalCache(timeRangeMs = null) {
  if (!api.browsingData?.removeCache) {
    return {
      success: false,
      cleared: [],
      failed: [DATA_TYPES.CACHE],
      error: 'browsingData.removeCache() not available.',
    };
  }

  try {
    const since = timeRangeToSince(timeRangeMs);
    await api.browsingData.removeCache({ since });
    return { success: true, cleared: [DATA_TYPES.CACHE], failed: [] };
  } catch (err) {
    return {
      success: false,
      cleared: [],
      failed: [DATA_TYPES.CACHE],
      error: err.message,
    };
  }
}
