

import { icon, iconEl } from '../shared/icons.js';
import { initTheme, applyTheme } from '../shared/theme.js';
import {
  getSettings, saveSettings, resetSettings,
  getCustomPresets, saveCustomPresets, upsertCustomPreset, deleteCustomPreset,
  getProtectedSites, addProtectedSite, removeProtectedSite,
  getStats, resetStats,
  exportConfig, importConfig,
} from '../core/storage.js';
import { normalizeDomain, isProtectedDomain } from '../shared/utils.js';
import { validateDomainInput } from '../core/validation.js';
import { sendMessage } from '../compatibility/api.js';
import {
  ACTIONS, BRAND, DATA_TYPES, DATA_TYPE_META, DEFAULT_PRESETS,
  PRESET_IDS, THEMES, DANGER_LEVELS,
} from '../shared/constants.js';

let _settings = null;
let _customPresets = [];
let _protectedSites = [];
let _stats = null;
let _caps = null;
let _editingPresetId = null;

const $ = (id) => document.getElementById(id);

async function init() {
  [_settings, _customPresets, _protectedSites, _stats] = await Promise.all([
    getSettings(),
    getCustomPresets(),
    getProtectedSites(),
    getStats(),
  ]);

  _caps = await sendMessage({ action: ACTIONS.GET_CAPABILITIES }).catch(() => null);

  initTheme(_settings.theme);
  injectNavIcons();
  bindNavigation();
  renderGeneral();
  renderPresets();
  renderProtectedSites();
  renderAppearance();
  renderStats();
  renderAbout();
  injectInfoIcons();
  bindGlobalEvents();
}

function injectNavIcons() {
  const navIconMap = {
    'nav-icon-general': 'settings',
    'nav-icon-presets': 'broom',
    'nav-icon-protected': 'shield',
    'nav-icon-appearance': 'moon',
    'nav-icon-stats': 'database',
    'nav-icon-privacy': 'lock',
    'nav-icon-about': 'info',
    'nav-icon-advanced': 'warning',
  };
  for (const [id, name] of Object.entries(navIconMap)) {
    const el = $(id);
    if (el) el.innerHTML = icon(name);
  }
}

function injectInfoIcons() {
  const els = {
    'protected-info-icon': 'info',
    'privacy-info-icon': 'shield',
    'theme-icon-system': 'monitor',
    'theme-icon-light': 'sun',
    'theme-icon-dark': 'moon',
  };
  for (const [id, name] of Object.entries(els)) {
    const el = $(id);
    if (el) el.innerHTML = icon(name);
  }
}

function bindNavigation() {
  const links = document.querySelectorAll('.opts-nav__link');
  const sections = document.querySelectorAll('.opts-section');

  links.forEach((link) => {
    link.addEventListener('click', () => {
      const target = link.dataset.section;

      links.forEach((l) => {
        l.classList.remove('active');
        l.removeAttribute('aria-current');
      });
      sections.forEach((s) => s.classList.remove('active'));

      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
      $(`section-${target}`)?.classList.add('active');

      
      if (target === 'stats') renderStats();
      if (target === 'about') renderAbout();
    });
  });
}

function renderGeneral() {
  
  const select = $('default-preset');
  if (select) {
    select.innerHTML = '';
    const allPresets = [
      ...DEFAULT_PRESETS.filter((p) => p.id !== PRESET_IDS.CUSTOM),
      ..._customPresets,
    ];
    for (const p of allPresets) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      if (p.id === _settings.defaultPresetId) opt.selected = true;
      select.appendChild(opt);
    }
  }

  
  const ctxToggle = $('toggle-context-menu');
  if (ctxToggle) ctxToggle.checked = _settings.contextMenuEnabled ?? true;

  $('btn-save-general')?.addEventListener('click', async () => {
    _settings.defaultPresetId = $('default-preset')?.value ?? _settings.defaultPresetId;
    _settings.contextMenuEnabled = $('toggle-context-menu')?.checked ?? true;
    await saveSettings(_settings);
    showToast('Settings saved.', 'success');
  });
}

function renderPresets() {
  const list = $('custom-preset-list');
  if (!list) return;

  list.innerHTML = '';

  if (_customPresets.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Create a preset for your most-used cleanup workflow.';
    list.appendChild(empty);
  } else {
    for (const preset of _customPresets) {
      list.appendChild(buildPresetItem(preset));
    }
  }

  $('btn-add-preset')?.addEventListener('click', () => openPresetEditor(null));
}

function buildPresetItem(preset) {
  const item = document.createElement('div');
  item.className = 'preset-item';
  item.dataset.id = preset.id;

  const info = document.createElement('div');
  info.className = 'preset-item__info';

  const name = document.createElement('div');
  name.className = 'preset-item__name';
  name.textContent = preset.name;

  const types = document.createElement('div');
  types.className = 'preset-item__types';
  types.textContent = (preset.dataTypes ?? [])
    .map((t) => DATA_TYPE_META[t]?.label ?? t)
    .join(', ') || 'No data types selected';

  info.appendChild(name);
  info.appendChild(types);

  const actions = document.createElement('div');
  actions.className = 'preset-item__actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'btn btn--ghost btn--sm';
  editBtn.textContent = 'Edit';
  editBtn.addEventListener('click', () => openPresetEditor(preset));

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn btn--ghost btn--sm text-danger';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', async () => {
    await deleteCustomPreset(preset.id);
    _customPresets = await getCustomPresets();
    renderPresets();
    showToast('Preset deleted.', 'success');
  });

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);
  item.appendChild(info);
  item.appendChild(actions);
  return item;
}

function openPresetEditor(preset) {
  _editingPresetId = preset?.id ?? null;
  const editor = $('preset-editor');
  const titleEl = $('preset-editor-title');
  const nameInput = $('preset-name');
  const typesContainer = $('preset-editor-types');

  if (!editor || !titleEl || !nameInput || !typesContainer) return;

  titleEl.textContent = preset ? 'Edit Preset' : 'New Preset';
  nameInput.value = preset?.name ?? '';
  typesContainer.innerHTML = '';

  
  const siteTypes = [
    DATA_TYPES.CACHE_STORAGE,
    DATA_TYPES.LOCAL_STORAGE,
    DATA_TYPES.INDEXEDDB,
    DATA_TYPES.SERVICE_WORKERS,
    DATA_TYPES.COOKIES,
  ];

  for (const type of siteTypes) {
    const meta = DATA_TYPE_META[type];
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'chip-input';
    cb.id = `editor-dt-${type}`;
    cb.value = type;
    cb.checked = (preset?.dataTypes ?? []).includes(type);
    cb.setAttribute('aria-label', meta.label);

    const label = document.createElement('label');
    label.htmlFor = cb.id;
    label.className = `chip-label${meta.danger === DANGER_LEVELS.HIGH ? ' chip-danger' : ''}`;
    label.textContent = meta.label;

    typesContainer.appendChild(cb);
    typesContainer.appendChild(label);
  }

  editor.classList.remove('hidden');
  nameInput.focus();

  $('btn-cancel-preset')?.addEventListener('click', () => {
    editor.classList.add('hidden');
    _editingPresetId = null;
  }, { once: true });

  $('btn-save-preset')?.addEventListener('click', async () => {
    const name = nameInput.value.trim();
    if (!name) { showToast('Preset name is required.', 'error'); return; }

    const dataTypes = Array.from(typesContainer.querySelectorAll('input:checked')).map((cb) => cb.value);
    const id = _editingPresetId ?? `custom-${Date.now()}`;

    await upsertCustomPreset({ id, name, dataTypes, scope: 'site', builtin: false });
    _customPresets = await getCustomPresets();
    editor.classList.add('hidden');
    _editingPresetId = null;
    renderPresets();
    showToast('Preset saved.', 'success');
  }, { once: true });
}

function renderProtectedSites() {
  const list = $('protected-domain-list');
  if (!list) return;

  list.innerHTML = '';

  if (_protectedSites.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.setAttribute('role', 'listitem');
    empty.textContent = 'No protected sites yet.';
    list.appendChild(empty);
  } else {
    for (const domain of _protectedSites) {
      list.appendChild(buildDomainItem(domain));
    }
  }

  
  const addBtn = $('btn-add-domain');
  const input = $('add-domain-input');

  const doAdd = async () => {
    const val = input?.value?.trim() ?? '';
    const { valid, domain, error } = validateDomainInput(val);
    if (!valid) { showToast(error ?? 'Invalid domain.', 'error'); return; }
    if (_protectedSites.includes(domain)) { showToast('Already in protected list.', 'info'); return; }
    await addProtectedSite(domain);
    _protectedSites = await getProtectedSites();
    if (input) input.value = '';
    renderProtectedSites();
    showToast(`${domain} added to protected list.`, 'success');
  };

  addBtn?.addEventListener('click', doAdd);
  input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') doAdd(); });
}

function buildDomainItem(domain) {
  const item = document.createElement('div');
  item.className = 'domain-item';
  item.setAttribute('role', 'listitem');

  const name = document.createElement('span');
  name.className = 'domain-item__name';
  name.textContent = domain;

  const removeBtn = document.createElement('button');
  removeBtn.className = 'domain-item__remove';
  removeBtn.setAttribute('aria-label', `Remove ${domain} from protected list`);
  removeBtn.innerHTML = icon('x');
  removeBtn.addEventListener('click', async () => {
    await removeProtectedSite(domain);
    _protectedSites = await getProtectedSites();
    renderProtectedSites();
    showToast(`${domain} removed.`, 'success');
  });

  item.appendChild(name);
  item.appendChild(removeBtn);
  return item;
}

function renderAppearance() {
  const themes = ['system', 'light', 'dark'];

  for (const t of themes) {
    const btn = $(`theme-${t}`);
    if (!btn) continue;

    const isActive = _settings.theme === t;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));

    btn.addEventListener('click', async () => {
      _settings.theme = t;
      await saveSettings(_settings);
      applyTheme(t);

      themes.forEach((theme) => {
        const b = $(`theme-${theme}`);
        const a = theme === t;
        b?.classList.toggle('active', a);
        b?.setAttribute('aria-pressed', String(a));
      });

      showToast('Theme saved.', 'success');
    });
  }
}

async function renderStats() {
  _stats = await getStats();
  const grid = $('stats-grid');
  if (!grid) return;

  grid.innerHTML = '';

  const items = [
    { label: 'Hard Reloads', value: _stats.hardReloads },
    { label: 'Site Resets', value: _stats.cleanCaches },
    { label: 'Browser Cleanups', value: _stats.browserCleanups },
  ];

  for (const { label, value } of items) {
    const card = document.createElement('div');
    card.className = 'stat-card';

    const val = document.createElement('div');
    val.className = 'stat-card__value';
    val.textContent = value.toLocaleString();

    const lbl = document.createElement('div');
    lbl.className = 'stat-card__label';
    lbl.textContent = label;

    card.appendChild(val);
    card.appendChild(lbl);
    grid.appendChild(card);
  }

  
  const statsToggle = $('toggle-stats');
  if (statsToggle) statsToggle.checked = _settings.statsEnabled ?? true;

  $('btn-save-stats')?.addEventListener('click', async () => {
    _settings.statsEnabled = $('toggle-stats')?.checked ?? true;
    await saveSettings(_settings);
    showToast('Settings saved.', 'success');
  });

  $('btn-reset-stats')?.addEventListener('click', () => {
    showModal({
      title: 'Reset statistics?',
      desc: 'This will reset all operation counters to zero.',
      confirmLabel: 'Reset',
      onConfirm: async () => {
        await resetStats();
        _stats = await getStats();
        renderStats();
        showToast('Statistics reset.', 'success');
      },
    });
  });
}

async function renderAbout() {
  const versionEl = $('about-version');
  if (versionEl) versionEl.textContent = `Version ${BRAND.VERSION}`;

  const tbody = $('capability-tbody');
  if (!tbody || !_caps) return;

  tbody.innerHTML = '';

  const capRows = [
    { label: 'Hard Reload', key: 'hardReload' },
    { label: 'Site HTTP Cache', key: 'siteHttpCache', note: _caps.notes?.firefoxCacheNote },
    { label: 'Site Cookies', key: 'siteCookies' },
    { label: 'Site LocalStorage', key: 'siteLocalStorage' },
    { label: 'Site IndexedDB', key: 'siteIndexedDB' },
    { label: 'Site Cache Storage', key: 'siteCacheStorage' },
    { label: 'Service Workers', key: 'siteServiceWorkers' },
    { label: 'Global Cache Cleanup', key: 'globalCache' },
    { label: 'Browsing History', key: 'browsingHistory' },
    { label: 'Download History', key: 'downloadHistory' },
    { label: 'Form Data', key: 'formData' },
    { label: 'Context Menus', key: 'contextMenus' },
    { label: 'Keyboard Commands', key: 'commands' },
  ];

  for (const { label, key, note } of capRows) {
    const supported = _caps[key] ?? false;
    const tr = document.createElement('tr');

    const tdLabel = document.createElement('td');
    tdLabel.textContent = label;

    const tdStatus = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `capability-badge capability-badge--${supported ? 'yes' : (note ? 'partial' : 'no')}`;
    badge.innerHTML = `${icon(supported ? 'check' : (note ? 'info' : 'x'))} ${supported ? 'Supported' : (note ? 'Limited' : 'Not supported')}`;
    tdStatus.appendChild(badge);

    if (note) {
      const noteEl = document.createElement('div');
      noteEl.style.cssText = 'font-size:11px; color:var(--text-muted); margin-top:4px;';
      noteEl.textContent = note;
      tdStatus.appendChild(noteEl);
    }

    tr.appendChild(tdLabel);
    tr.appendChild(tdStatus);
    tbody.appendChild(tr);
  }
}

function bindGlobalEvents() {
  
  $('btn-reset-settings')?.addEventListener('click', () => {
    showModal({
      title: 'Reset all CleanCache settings?',
      desc: 'This will restore all settings to defaults, clear your protected sites list, custom presets, and statistics. Your browser data will not be affected.',
      confirmLabel: 'Reset Settings',
      onConfirm: async () => {
        await resetSettings();
        await resetStats();
        _settings = await getSettings();
        _customPresets = [];
        _protectedSites = [];
        _stats = await getStats();
        initTheme(_settings.theme);
        renderGeneral();
        renderPresets();
        renderProtectedSites();
        renderAppearance();
        renderStats();
        showToast('Settings reset to defaults.', 'success');
      },
    });
  });

  
  $('btn-export')?.addEventListener('click', async () => {
    const config = await exportConfig();
    const json = JSON.stringify(config, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cleancache-settings-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Settings exported.', 'success');
  });

  
  $('btn-import-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    let config;
    try { config = JSON.parse(text); } catch {
      showToast('Invalid JSON file.', 'error'); return;
    }

    const result = await importConfig(config);
    if (result.success) {
      _settings = await getSettings();
      _customPresets = await getCustomPresets();
      _protectedSites = await getProtectedSites();
      initTheme(_settings.theme);
      renderGeneral();
      renderPresets();
      renderProtectedSites();
      renderAppearance();
      showToast('Settings imported successfully.', 'success');
    } else {
      showToast(result.error ?? 'Import failed.', 'error');
    }

    e.target.value = '';
  });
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

  confirmBtn.onclick = async () => {
    closeModal();
    if (_modalOnConfirm) await _modalOnConfirm();
  };

  $('modal-cancel').onclick = closeModal;

  overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };

  const trapFn = (e) => {
    if (e.key === 'Escape') closeModal();
  };
  overlay._escFn = trapFn;
  document.addEventListener('keydown', trapFn, { once: true });
}

function closeModal() {
  const overlay = $('modal-overlay');
  overlay?.classList.add('hidden');
  if (overlay?._escFn) {
    document.removeEventListener('keydown', overlay._escFn);
    overlay._escFn = null;
  }
  _focusBeforeModal?.focus();
}

function showToast(message, type = 'info') {
  const container = $('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'status');

  const iconSpan = document.createElement('span');
  iconSpan.setAttribute('aria-hidden', 'true');
  iconSpan.innerHTML = icon(type === 'success' ? 'check' : type === 'error' ? 'x' : 'info');

  const text = document.createElement('span');
  text.textContent = message;

  toast.appendChild(iconSpan);
  toast.appendChild(text);
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast--out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 3000);
}

document.addEventListener('DOMContentLoaded', init);
