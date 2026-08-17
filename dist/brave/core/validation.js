

import { PROTECTED_PROTOCOLS } from '../shared/constants.js';
import { normalizeHostname, normalizeOrigin, isProtectedUrl } from '../shared/utils.js';

export function validateTabUrl(url) {
  
  if (!url || url === '') {
    return {
      valid: false,
      hostname: null,
      origin: null,
      reason: 'empty',
      userMessage: 'This page cannot be reset. Open a website to use CleanCache.',
    };
  }

  
  if (isProtectedUrl(url)) {
    let protocol = '';
    try {
      protocol = new URL(url).protocol;
    } catch {
      
    }

    if (protocol === 'file:') {
      return {
        valid: false,
        hostname: null,
        origin: null,
        reason: 'file',
        userMessage: 'Local file pages cannot be reset by extensions.',
      };
    }

    return {
      valid: false,
      hostname: null,
      origin: null,
      reason: 'protected',
      userMessage: 'This page cannot be reset. Browser internal pages are protected from extensions.',
    };
  }

  
  const hostname = normalizeHostname(url);
  const origin = normalizeOrigin(url);

  if (!hostname || !origin) {
    return {
      valid: false,
      hostname: null,
      origin: null,
      reason: 'unparseable',
      userMessage: 'This page URL could not be parsed.',
    };
  }

  return {
    valid: true,
    hostname,
    origin,
    reason: 'ok',
    userMessage: '',
  };
}

export function getProtectedPageInfo(url) {
  if (!url) {
    return { isProtected: true, label: 'Empty page' };
  }

  
  const protectedPrefixes = [
    { prefix: 'chrome://', label: 'Chrome internal page' },
    { prefix: 'chrome-extension://', label: 'Extension page' },
    { prefix: 'edge://', label: 'Edge internal page' },
    { prefix: 'brave://', label: 'Brave internal page' },
    { prefix: 'opera://', label: 'Opera internal page' },
    { prefix: 'about:', label: 'Browser internal page' },
    { prefix: 'moz-extension://', label: 'Extension page' },
    { prefix: 'safari-extension://', label: 'Extension page' },
    { prefix: 'safari-web-extension://', label: 'Extension page' },
    { prefix: 'view-source:', label: 'Source viewer' },
    { prefix: 'devtools:', label: 'DevTools page' },
    { prefix: 'chrome-devtools://', label: 'DevTools page' },
    { prefix: 'file://', label: 'Local file' },
    { prefix: 'data:', label: 'Data URL' },
    { prefix: 'javascript:', label: 'JavaScript URL' },
  ];

  for (const { prefix, label } of protectedPrefixes) {
    if (url.toLowerCase().startsWith(prefix.toLowerCase())) {
      return { isProtected: true, label };
    }
  }

  if (isProtectedUrl(url)) {
    return { isProtected: true, label: 'Protected page' };
  }

  return { isProtected: false, label: '' };
}

export function validateDomainInput(input) {
  if (!input || typeof input !== 'string') {
    return { valid: false, domain: null, error: 'Domain cannot be empty.' };
  }

  const trimmed = input.trim().toLowerCase();

  if (trimmed.length === 0) {
    return { valid: false, domain: null, error: 'Domain cannot be empty.' };
  }

  
  try {
    const testUrl = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
    const { hostname, protocol } = new URL(testUrl);

    if (!hostname || hostname.length === 0) {
      return { valid: false, domain: null, error: 'Invalid domain name.' };
    }

    
    if (PROTECTED_PROTOCOLS.has(protocol)) {
      return { valid: false, domain: null, error: 'Cannot protect browser internal pages.' };
    }

    
    
    const cleaned = hostname.replace(/\.$/, '');
    return { valid: true, domain: cleaned, error: null };
  } catch {
    return { valid: false, domain: null, error: 'Invalid domain name.' };
  }
}
