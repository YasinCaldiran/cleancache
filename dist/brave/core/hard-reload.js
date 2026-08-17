

import { api, reloadTab } from '../compatibility/api.js';

export async function hardReload(tabId) {
  if (!api.tabs?.reload) {
    return { success: false, error: 'tabs.reload API not available in this browser.' };
  }

  if (typeof tabId !== 'number' || tabId < 0) {
    return { success: false, error: 'Invalid tab ID.' };
  }

  try {
    await reloadTab(tabId);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message ?? 'Hard reload failed.' };
  }
}

export async function hardReloadActiveTab() {
  if (!api.tabs?.query) {
    return { success: false, error: 'tabs.query API not available.' };
  }

  try {
    const tabs = await api.tabs.query({ active: true, currentWindow: true });
    const tab = tabs?.[0];

    if (!tab?.id) {
      return { success: false, error: 'No active tab found.' };
    }

    const result = await hardReload(tab.id);
    return { ...result, tabId: tab.id };
  } catch (err) {
    return { success: false, error: err.message ?? 'Hard reload failed.' };
  }
}
