

import { api } from '../compatibility/api.js';
import { detectCapabilities } from '../compatibility/capabilities.js';
import { execute } from '../core/cleaner.js';
import { ACTIONS, BRAND } from '../shared/constants.js';
import { validateTabUrl } from '../core/validation.js';

function handleMessage(message, _sender, sendResponse) {
  const handle = async () => {
    const { action } = message;

    switch (action) {
      case ACTIONS.GET_CAPABILITIES: {
        const caps = await detectCapabilities();
        return caps;
      }

      case ACTIONS.GET_ACTIVE_TAB_INFO: {
        const tabs = await api.tabs.query({ active: true, currentWindow: true });
        const tab = tabs?.[0];
        if (!tab) return { tab: null, validation: null };
        const validation = validateTabUrl(tab.url);
        return {
          tab: { id: tab.id, url: tab.url, title: tab.title, favIconUrl: tab.favIconUrl },
          validation,
        };
      }

      case ACTIONS.HARD_RELOAD: {
        const caps = await detectCapabilities();
        const tabs = await api.tabs.query({ active: true, currentWindow: true });
        const tab = tabs?.[0];
        if (!tab) return { success: false, error: 'No active tab.' };
        return execute({ action: 'hardReload', tab, capabilities: caps });
      }

      case ACTIONS.CLEAN_CACHE: {
        const { presetId, dataTypes, doHardReload, customPresets } = message;
        const caps = await detectCapabilities();
        const tabs = await api.tabs.query({ active: true, currentWindow: true });
        const tab = tabs?.[0];
        if (!tab) return { success: false, error: 'No active tab.' };
        return execute({
          action: 'site',
          presetId,
          dataTypes,
          doHardReload,
          customPresets,
          tab,
          capabilities: caps,
        });
      }

      case ACTIONS.BROWSER_CLEANUP: {
        const { dataTypes, timeRangeMs } = message;
        const caps = await detectCapabilities();
        const tabs = await api.tabs.query({ active: true, currentWindow: true });
        const tab = tabs?.[0];
        return execute({ action: 'browser', dataTypes, timeRangeMs, tab, capabilities: caps });
      }

      default:
        return { success: false, error: `Unknown action: ${action}` };
    }
  };

  
  
  handle()
    .then(sendResponse)
    .catch((err) => sendResponse({ success: false, error: err.message }));

  return true; 
}

api.runtime.onMessage.addListener(handleMessage);

async function setupContextMenu() {
  if (!api.contextMenus?.create) return;

  
  try {
    await api.contextMenus.removeAll();
  } catch {
    
  }

  const settings = await (async () => {
    try {
      const { getSettings } = await import('../core/storage.js');
      return getSettings();
    } catch {
      return { contextMenuEnabled: true };
    }
  })();

  if (!settings.contextMenuEnabled) return;

  api.contextMenus.create({
    id: 'sr-parent',
    title: BRAND.NAME,
    contexts: ['page'],
  });

  api.contextMenus.create({
    id: 'sr-hard-reload',
    parentId: 'sr-parent',
    title: 'Hard Reload',
    contexts: ['page'],
  });

  api.contextMenus.create({
    id: 'sr-reset-site',
    parentId: 'sr-parent',
    title: 'Reset This Site',
    contexts: ['page'],
  });
}

if (api.contextMenus?.onClicked) {
  api.contextMenus.onClicked.addListener(async (info, tab) => {
    if (!tab) return;
    const caps = await detectCapabilities();

    switch (info.menuItemId) {
      case 'sr-hard-reload':
        await execute({ action: 'hardReload', tab, capabilities: caps });
        break;

      case 'sr-reset-site': {
        const { getSettings, getCustomPresets } = await import('../core/storage.js');
        const [settings, customPresets] = await Promise.all([getSettings(), getCustomPresets()]);
        await execute({
          action: 'site',
          presetId: settings.defaultPresetId,
          doHardReload: true,
          customPresets,
          tab,
          capabilities: caps,
        });
        break;
      }
    }
  });
}

if (api.commands?.onCommand) {
  api.commands.onCommand.addListener(async (command) => {
    const tabs = await api.tabs.query({ active: true, currentWindow: true });
    const tab = tabs?.[0];
    if (!tab) return;

    const caps = await detectCapabilities();

    switch (command) {
      case 'hard-reload':
        await execute({ action: 'hardReload', tab, capabilities: caps });
        break;

      case 'reset-site': {
        const { getSettings, getCustomPresets } = await import('../core/storage.js');
        const [settings, customPresets] = await Promise.all([getSettings(), getCustomPresets()]);
        await execute({
          action: 'site',
          presetId: settings.defaultPresetId,
          doHardReload: true,
          customPresets,
          tab,
          capabilities: caps,
        });
        break;
      }
    }
  });
}

api.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install' || details.reason === 'update') {
    await setupContextMenu();
  }
});

setupContextMenu().catch(() => {});
