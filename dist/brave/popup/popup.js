

import { icon, iconEl } from '../shared/icons.js';
import { initTheme } from '../shared/theme.js';
import { getSettings, getCustomPresets, getProtectedSites } from '../core/storage.js';
import { isProtectedDomain } from '../shared/utils.js';
import { sendMessage } from '../compatibility/api.js';
import {
  ACTIONS, DATA_TYPES, DATA_TYPE_META, DEFAULT_PRESETS,
  PRESET_IDS, TIME_RANGES, DANGER_LEVELS,
} from '../shared/constants.js';

let _caps = null;           
let _tab = null;            
let _validation = null;     
let _settings = null;       
let _customPresets = [];    
let _protectedSites = [];   
let _isLocked = false;      

function $(id) { return document.getElementById(id); }

async function init() {
  
  _settings = await getSettings();
  initTheme(_settings.theme);

  
  [_customPresets, _protectedSites] = await Promise.all([
    getCustomPresets(),
    getProtectedSites(),
  ]);

  
  injectStaticIcons();

  
  const [capsResponse, tabResponse] = await Promise.all([
    sendMessage({ action: ACTIONS.GET_CAPABILITIES }).catch(() => null),
    sendMessage({ action: ACTIONS.GET_ACTIVE_TAB_INFO }).catch(() => null),
  ]);

  _caps = capsResponse;
  if (tabResponse) {
    _tab = tabResponse.tab;
    _validation = tabResponse.validation;
  }

  
  renderSiteInfo();
  renderQuickActions();
  renderPresetSelector();
  renderBrowserCleanup();
  bindEvents();
}

function injectStaticIcons() {
  const iconMap = {
    'btn-settings': 'settings',
    'icon-hard-reload': 'hardRefresh',
    'icon-clear-cache': 'broom',
    'icon-browser-cleanup': 'browser',
    'note-info-icon': 'info',
    'notice-shield-icon': 'shield',
    'protected-icon': 'lock',
  };

  for (const [id, name] of Object.entries(iconMap)) {
    const el = $(id);
    if (el) el.innerHTML = icon(name);
  }

  
  const chevron = $('chevron-browser');
  if (chevron) chevron.innerHTML = icon('chevronDown');

  
  for (const id of ['arrow-hard-reload', 'arrow-clear-cache']) {
    const el = $(id);
    if (el) el.innerHTML = icon('chevronRight');
  }
}

function renderSiteInfo() {
  const hostnameEl = $('site-hostname');
  const labelEl = $('site-label');
  const faviconEl = $('site-favicon');
  const protectedBanner = $('protected-banner');
  const popupBody = $('popup-body');
  const siteInfo = $('site-info');

  
  if (!_validation?.valid) {
    if (hostnameEl) hostnameEl.textContent = _validation?.userMessage ?? 'No active tab';
    if (labelEl) labelEl.textContent = '';
    if (faviconEl) faviconEl.innerHTML = icon('browser');

    
    if (protectedBanner) protectedBanner.classList.remove('hidden');
    if (popupBody) popupBody.classList.add('hidden');

    const titleEl = $('protected-title');
    const descEl = $('protected-desc');
    if (titleEl) titleEl.textContent = 'This page cannot be reset.';
    if (descEl) descEl.textContent = _validation?.userMessage ?? 'This page is not supported.';
    return;
  }

  
  if (hostnameEl) hostnameEl.textContent = _validation.hostname;
  if (labelEl) labelEl.textContent = 'Current website';
  if (faviconEl) faviconEl.innerHTML = icon('browser');

  
  if (protectedBanner) protectedBanner.classList.add('hidden');
  if (popupBody) popupBody.classList.remove('hidden');

  
  const isProtected = isProtectedDomain(_validation.hostname, _protectedSites);
  const notice = $('protected-site-notice');
  if (notice) {
    if (isProtected) notice.classList.remove('hidden');
    else notice.classList.add('hidden');
  }
}

function renderQuickActions() {
  if (!_caps) return;

  
  const btnHardReload = $('btn-hard-reload');
  if (btnHardReload) {
    if (!_caps.hardReload) {
      btnHardReload.disabled = true;
      const desc = $('desc-hard-reload');
      if (desc) desc.textContent = 'Not supported in this browser.';
      setUnsupportedBadge($('arrow-hard-reload'));
    }
  }

  
  const btnClearCache = $('btn-clear-cache');
  const descClearCache = $('desc-clear-cache');
  if (btnClearCache) {
    if (!_caps.globalCache) {
      btnClearCache.disabled = true;
      if (descClearCache) descClearCache.textContent = 'Not supported in this browser.';
      setUnsupportedBadge($('arrow-clear-cache'));
    } else if (_caps.engine === 'firefox') {
      if (descClearCache) descClearCache.textContent = 'Clears entire browser cache (Firefox), then reloads.';
    }
  }
}

function setUnsupportedBadge(el) {
  if (!el) return;
  el.innerHTML = '';
  const badge = document.createElement('span');
  badge.className = 'unsupported-badge';
  badge.textContent = 'Unsupported';
  el.appendChild(badge);
}

function renderPresetSelector() {
  const select = $('preset-select');
  if (!select) return;

  
  select.innerHTML = '';

  const allPresets = [
    ...DEFAULT_PRESETS,
    ..._customPresets.map((p) => ({ ...p, builtin: false })),
    { id: PRESET_IDS.CUSTOM, name: 'Custom', description: 'Choose data types manually', builtin: true },
  ];

  for (const preset of allPresets) {
    const opt = document.createElement('option');
    opt.value = preset.id;
    opt.textContent = preset.name;
    if (preset.id === (_settings?.defaultPresetId ?? PRESET_IDS.DEVELOPER_RESET)) {
      opt.selected = true;
    }
    select.appendChild(opt);
  }

  
  onPresetChange();
}

function onPresetChange() {
  const select = $('preset-select');
  const grid = $('data-types-grid');
  if (!select || !grid) return;

  const presetId = select.value;
  const showCustom = presetId === PRESET_IDS.CUSTOM;

  grid.classList.toggle('hidden', !showCustom);

  if (showCustom) {
    renderDataTypesGrid(grid, _caps, 'custom-');
  }

  
  renderCapabilityNote(presetId);
}

function renderDataTypesGrid(container, caps, prefix = '') {
  container.innerHTML = '';

  const siteTypes = [
    DATA_TYPES.CACHE,
    DATA_TYPES.CACHE_STORAGE,
    DATA_TYPES.LOCAL_STORAGE,
    DATA_TYPES.INDEXEDDB,
    DATA_TYPES.SERVICE_WORKERS,
    DATA_TYPES.COOKIES,
  ];

  for (const type of siteTypes) {
    const meta = DATA_TYPE_META[type];
    const capKey = typeToCapKey(type);
    const isSupported = capKey ? (caps?.[capKey] ?? false) : false;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'chip-input';
    checkbox.id = `${prefix}dt-${type}`;
    checkbox.name = type;
    checkbox.value = type;
    checkbox.disabled = !isSupported;
    checkbox.checked = isSupported && defaultChecked(type);
    checkbox.setAttribute('aria-label', meta.label);

    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.className = `chip-label${meta.danger === DANGER_LEVELS.HIGH ? ' chip-danger' : ''}${!isSupported ? ' disabled' : ''}`;
    label.textContent = meta.label;

    container.appendChild(checkbox);
    container.appendChild(label);
  }
}

function renderCapabilityNote(presetId) {
  const banner = $('capability-note');
  const textEl = $('capability-note-text');
  if (!banner || !textEl) return;

  
  const presetsWithCache = [
    PRESET_IDS.DEVELOPER_RESET,
    PRESET_IDS.DEEP_RESET,
    PRESET_IDS.BROWSER_CACHE,
  ];

  if (_caps?.notes?.firefoxCacheNote && presetsWithCache.includes(presetId)) {
    textEl.textContent = _caps.notes.firefoxCacheNote;
    banner.classList.remove('hidden');
  } else if (_caps?.notes?.siteHttpCacheLimited && presetsWithCache.includes(presetId)) {
    textEl.textContent = 'HTTP cache can only be cleared browser-wide in this browser.';
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function typeToCapKey(type) {
  const map = {
    [DATA_TYPES.CACHE]: 'siteHttpCache',
    [DATA_TYPES.CACHE_STORAGE]: 'siteCacheStorage',
    [DATA_TYPES.LOCAL_STORAGE]: 'siteLocalStorage',
    [DATA_TYPES.INDEXEDDB]: 'siteIndexedDB',
    [DATA_TYPES.SERVICE_WORKERS]: 'siteServiceWorkers',
    [DATA_TYPES.COOKIES]: 'siteCookies',
  };
  return map[type] ?? null;
}

function defaultChecked(type) {
  
  const defaultOn = [
    DATA_TYPES.CACHE_STORAGE,
    DATA_TYPES.LOCAL_STORAGE,
    DATA_TYPES.INDEXEDDB,
    DATA_TYPES.SERVICE_WORKERS,
  ];
  return defaultOn.includes(type);
}

function renderBrowserCleanup() {
  const grid = $('browser-data-types-grid');
  if (!grid || !_caps) return;

  const globalTypes = [
    { type: DATA_TYPES.CACHE, capKey: 'globalCache', defaultOn: true },
    { type: DATA_TYPES.COOKIES, capKey: 'globalCookies', defaultOn: false },
    { type: DATA_TYPES.HISTORY, capKey: 'browsingHistory', defaultOn: false },
    { type: DATA_TYPES.DOWNLOADS, capKey: 'downloadHistory', defaultOn: false },
    { type: DATA_TYPES.FORM_DATA, capKey: 'formData', defaultOn: false },
  ];

  grid.innerHTML = '';

  for (const { type, capKey, defaultOn } of globalTypes) {
    const meta = DATA_TYPE_META[type];
    const isSupported = _caps[capKey] ?? false;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'chip-input';
    checkbox.id = `browser-dt-${type}`;
    checkbox.name = type;
    checkbox.value = type;
    checkbox.disabled = !isSupported;
    checkbox.checked = isSupported && defaultOn;
    checkbox.setAttribute('aria-label', meta.label);

    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.className = `chip-label${meta.danger === DANGER_LEVELS.HIGH ? ' chip-danger' : ''}${!isSupported ? ' disabled' : ''}`;
    label.textContent = isSupported ? meta.label : `${meta.label} (unsupported)`;

    grid.appendChild(checkbox);
    grid.appendChild(label);
  }

  
  const note = document.createElement('p');
  note.style.cssText = 'font-size:11px; color: var(--text-muted); grid-column: 1/-1; margin-top:4px; line-height:1.5;';
  note.textContent = 'Download history removes the list only — not the downloaded files.';
  grid.appendChild(note);
}

function bindEvents() {
  
  $('btn-settings')?.addEventListener('click', () => {
    
    if (typeof chrome !== 'undefined') {
      chrome.runtime.openOptionsPage?.();
    } else if (typeof browser !== 'undefined') {
      browser.runtime.openOptionsPage?.();
    }
  });

  
  $('btn-hard-reload')?.addEventListener('click', () => {
    if (_isLocked) return;
    runAction(() => sendMessage({ action: ACTIONS.HARD_RELOAD }), 'hardReload');
  });

  
  $('btn-clear-cache')?.addEventListener('click', () => {
    if (_isLocked) return;
    
    runAction(
      () => sendMessage({ action: ACTIONS.CLEAN_CACHE, presetId: PRESET_IDS.BROWSER_CACHE, doHardReload: true }),
      'clearCache'
    );
  });

  
  $('preset-select')?.addEventListener('change', onPresetChange);

  
  $('btn-reset-site')?.addEventListener('click', onResetSite);

  
  $('btn-browser-cleanup')?.addEventListener('click', onBrowserCleanup);

  
  $('result-close')?.addEventListener('click', () => {
    $('result-card')?.classList.add('hidden');
  });

  
  $('modal-cancel')?.addEventListener('click', closeModal);

  
  $('modal-overlay')?.addEventListener('click', (e) => {
    if (e.target === $('modal-overlay')) closeModal();
  });

  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

async function onResetSite() {
  if (_isLocked) return;

  const presetId = $('preset-select')?.value ?? PRESET_IDS.DEVELOPER_RESET;
  const isCustom = presetId === PRESET_IDS.CUSTOM;

  
  let dataTypes = null;
  if (isCustom) {
    const checkboxes = $('data-types-grid')?.querySelectorAll('input[type="checkbox"]:checked');
    dataTypes = Array.from(checkboxes ?? []).map((cb) => cb.value);
    if (dataTypes.length === 0) {
      showToast('Select at least one data type.', 'error');
      return;
    }
  }

  
  const preset = DEFAULT_PRESETS.find((p) => p.id === presetId)
    ?? _customPresets.find((p) => p.id === presetId);
  const types = dataTypes ?? preset?.dataTypes ?? [];

  
  const hasHighDanger = types.some((t) => DATA_TYPE_META[t]?.danger === DANGER_LEVELS.HIGH);

  const doReset = async () => {
    await runAction(
      () => sendMessage({
        action: ACTIONS.CLEAN_CACHE,
        presetId: isCustom ? undefined : presetId,
        dataTypes: isCustom ? dataTypes : undefined,
        doHardReload: true,
        customPresets: _customPresets,
      }),
      'site'
    );
  };

  if (hasHighDanger) {
    const hasCookies = types.includes(DATA_TYPES.COOKIES);
    showModal({
      title: hasCookies ? 'Clear cookies?' : 'Confirm reset',
      desc: hasCookies
        ? `This will clear cookies for ${_validation?.hostname ?? 'this site'}. You may be signed out.`
        : `This will clear selected data for ${_validation?.hostname ?? 'this site'}.`,
      confirmLabel: 'Reset Site',
      onConfirm: doReset,
    });
  } else {
    await doReset();
  }
}

async function onBrowserCleanup() {
  if (_isLocked) return;

  const checkboxes = $('browser-data-types-grid')?.querySelectorAll('input[type="checkbox"]:checked');
  const dataTypes = Array.from(checkboxes ?? []).map((cb) => cb.value);

  if (dataTypes.length === 0) {
    showToast('Select at least one data type.', 'error');
    return;
  }

  const timeRangeId = $('time-range-select')?.value ?? 'last24h';
  const timeRangeEntry = Object.values(TIME_RANGES).find((r) => r.id === timeRangeId);
  const timeRangeMs = timeRangeEntry?.ms ?? null;

  const hasHighDanger = dataTypes.some((t) => DATA_TYPE_META[t]?.danger === DANGER_LEVELS.HIGH);
  const label = dataTypes.map((t) => DATA_TYPE_META[t]?.label ?? t).join(', ');

  const doCleanup = async () => {
    await runAction(
      () => sendMessage({ action: ACTIONS.BROWSER_CLEANUP, dataTypes, timeRangeMs }),
      'browser'
    );
  };

  if (hasHighDanger || dataTypes.length >= 3) {
    showModal({
      title: 'Clear browser data?',
      desc: `This will clear ${label} across all websites${timeRangeEntry ? ` for ${timeRangeEntry.label.toLowerCase()}` : ''}.`,
      confirmLabel: 'Clear Data',
      onConfirm: doCleanup,
    });
  } else {
    await doCleanup();
  }
}

async function runAction(messageFn, actionType) {
  if (_isLocked) return;
  _isLocked = true;

  const resultCard = $('result-card');
  resultCard?.classList.add('hidden');

  
  const btnIds = {
    hardReload: 'btn-hard-reload',
    clearCache: 'btn-clear-cache',
    site: 'btn-reset-site',
    browser: 'btn-browser-cleanup',
  };
  const btn = $(btnIds[actionType]);
  const originalText = btn?.textContent ?? '';
  setButtonLoading(btn, true);

  try {
    const result = await messageFn();
    showResult(result, actionType);
  } catch (err) {
    showToast('Operation failed. Please try again.', 'error');
  } finally {
    setButtonLoading(btn, false, originalText);
    _isLocked = false;
  }
}

function setButtonLoading(btn, loading, originalText = '') {
  if (!btn) return;
  btn.disabled = loading;
  if (loading) {
    btn.classList.add('btn--loading');
    btn.setAttribute('aria-busy', 'true');
  } else {
    btn.classList.remove('btn--loading');
    btn.removeAttribute('aria-busy');
  }
}

function showResult(result, actionType) {
  if (!result) {
    showToast('No response from background.', 'error');
    return;
  }

  const resultCard = $('result-card');
  const statusIcon = $('result-status-icon');
  const titleEl = $('result-title');
  const listEl = $('result-list');

  if (!resultCard || !statusIcon || !titleEl || !listEl) return;

  listEl.innerHTML = '';
  statusIcon.innerHTML = '';
  statusIcon.className = 'result-card__status-icon';

  
  if (actionType === 'hardReload') {
    if (result.success) {
      showToast('Hard reload started.', 'success');
    } else {
      showToast(result.error ?? 'Hard reload failed.', 'error');
    }
    return;
  }

  
  const success = result.success || result.anySuccess;

  statusIcon.classList.add(success ? 'result-card__status-icon--success' : 'result-card__status-icon--error');
  statusIcon.innerHTML = icon(success ? 'check' : 'x');

  if (actionType === 'clearCache') {
    titleEl.textContent = success ? 'Cache cleared' : 'Cache clear failed';
    if (result.note) {
      addResultItem(listEl, result.note, 'note');
    }
  } else if (actionType === 'browser') {
    titleEl.textContent = success ? 'Browser data cleared' : 'Cleanup failed';
    for (const t of (result.cleared ?? [])) {
      addResultItem(listEl, DATA_TYPE_META[t]?.label ?? t, 'success');
    }
    for (const t of (result.failed ?? [])) {
      addResultItem(listEl, `${DATA_TYPE_META[t]?.label ?? t} (failed)`, 'error');
    }
  } else {
    
    titleEl.textContent = success ? 'Site reset complete' : 'Reset failed';
    for (const r of (result.results ?? [])) {
      if (r.success) {
        addResultItem(listEl, DATA_TYPE_META[r.type]?.label ?? r.type, 'success', r.note);
      } else if (r.note && !r.error) {
        addResultItem(listEl, DATA_TYPE_META[r.type]?.label ?? r.type, 'note', r.note);
      } else if (r.error) {
        addResultItem(listEl, `${DATA_TYPE_META[r.type]?.label ?? r.type}: ${r.error}`, 'error');
      }
    }
    if (result.reloaded) {
      addResultItem(listEl, 'Page reloaded', 'success');
    }
  }

  if (result.error && !success) {
    addResultItem(listEl, result.error, 'error');
  }

  
  $('result-close').innerHTML = icon('x');

  resultCard.classList.remove('hidden');
}

function addResultItem(list, text, type = 'success', note = null) {
  const li = document.createElement('li');
  li.className = `result-item result-item--${type}`;
  li.setAttribute('role', 'listitem');

  const iconSpan = document.createElement('span');
  iconSpan.setAttribute('aria-hidden', 'true');
  iconSpan.innerHTML = icon(type === 'success' ? 'check' : type === 'note' ? 'info' : 'x');

  const textDiv = document.createElement('div');

  const mainText = document.createElement('span');
  mainText.textContent = text;
  textDiv.appendChild(mainText);

  if (note) {
    const noteEl = document.createElement('div');
    noteEl.className = 'result-item__note';
    noteEl.textContent = note;
    textDiv.appendChild(noteEl);
  }

  li.appendChild(iconSpan);
  li.appendChild(textDiv);
  list.appendChild(li);
}

let _modalOnConfirm = null;
let _focusBeforeModal = null;

function showModal({ title, desc, confirmLabel = 'Confirm', onConfirm }) {
  const overlay = $('modal-overlay');
  const titleEl = $('modal-title');
  const descEl = $('modal-desc');
  const confirmBtn = $('modal-confirm');

  if (!overlay) return;

  
  _focusBeforeModal = document.activeElement;
  _modalOnConfirm = onConfirm;

  titleEl.textContent = title;
  descEl.textContent = desc;
  confirmBtn.textContent = confirmLabel;

  overlay.classList.remove('hidden');

  
  requestAnimationFrame(() => $('modal-cancel')?.focus());

  
  const focusable = overlay.querySelectorAll('button, [tabindex]:not([tabindex="-1"])');
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  overlay._trapFn = (e) => {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  overlay.addEventListener('keydown', overlay._trapFn);

  
  confirmBtn.onclick = async () => {
    closeModal();
    if (_modalOnConfirm) await _modalOnConfirm();
  };
}

function closeModal() {
  const overlay = $('modal-overlay');
  if (!overlay) return;
  overlay.classList.add('hidden');
  if (overlay._trapFn) {
    overlay.removeEventListener('keydown', overlay._trapFn);
    overlay._trapFn = null;
  }
  _modalOnConfirm = null;
  _focusBeforeModal?.focus();
}

function showToast(message, type = 'info') {
  const container = $('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  const iconSpan = document.createElement('span');
  iconSpan.setAttribute('aria-hidden', 'true');
  iconSpan.innerHTML = icon(
    type === 'success' ? 'check' : type === 'error' ? 'x' : 'info'
  );

  const text = document.createElement('span');
  text.textContent = message;

  toast.appendChild(iconSpan);
  toast.appendChild(text);
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast--out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 2800);
}

document.addEventListener('DOMContentLoaded', init);
