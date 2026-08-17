

import { PROTECTED_PROTOCOLS } from './constants.js';

export function normalizeHostname(url) {
  try {
    const parsed = new URL(url);
    
    return parsed.hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return null;
  }
}

export function normalizeOrigin(url) {
  try {
    const parsed = new URL(url);
    
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

export function isProtectedUrl(url) {
  if (!url) return true;
  try {
    const { protocol } = new URL(url);
    return PROTECTED_PROTOCOLS.has(protocol);
  } catch {
    
    return true;
  }
}

export function isFileUrl(url) {
  if (!url) return false;
  try {
    return new URL(url).protocol === 'file:';
  } catch {
    return false;
  }
}

export function toOriginFilter(url) {
  return normalizeOrigin(url);
}

export function normalizeDomain(input) {
  if (!input) return null;
  const trimmed = input.trim().toLowerCase();

  
  try {
    const url = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
    const { hostname } = new URL(url);
    return hostname.replace(/\.$/, '') || null;
  } catch {
    return null;
  }
}

export function isProtectedDomain(hostname, protectedDomains) {
  if (!hostname || !Array.isArray(protectedDomains)) return false;
  const h = hostname.toLowerCase();
  return protectedDomains.some((domain) => {
    const d = domain.toLowerCase();
    return h === d || h.endsWith(`.${d}`);
  });
}

export function setText(el, text) {
  if (el) el.textContent = text;
}

export function createElement(tag, { cls, text, attrs } = {}) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
  }
  return el;
}

export function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function timeRangeToSince(ms) {
  if (ms === null) return 0;
  return Date.now() - ms;
}

export function joinPath(...parts) {
  return parts.join('/').replace(/\/+/g, '/');
}
