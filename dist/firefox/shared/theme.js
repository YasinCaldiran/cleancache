

import { THEMES, STORAGE_KEYS } from './constants.js';

const THEME_ATTR = 'data-theme';

export function applyTheme(theme) {
  const root = document.documentElement;

  if (theme === THEMES.SYSTEM) {
    root.removeAttribute(THEME_ATTR);
    
  } else {
    root.setAttribute(THEME_ATTR, theme);
  }
}

export function resolveActiveTheme(theme) {
  if (theme === THEMES.LIGHT) return 'light';
  if (theme === THEMES.DARK) return 'dark';
  
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function initTheme(theme) {
  applyTheme(theme);

  if (theme === THEMES.SYSTEM) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyTheme(THEMES.SYSTEM);
    mq.addEventListener('change', handler);
  }
}
