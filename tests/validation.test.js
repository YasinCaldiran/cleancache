

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

const PROTECTED_PROTOCOLS = new Set([
  'chrome:', 'chrome-extension:', 'chrome-devtools:', 'edge:', 'brave:',
  'opera:', 'moz-extension:', 'safari-extension:', 'safari-web-extension:',
  'about:', 'data:', 'javascript:', 'view-source:', 'devtools:', 'file:',
]);

function normalizeHostname(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return null;
  }
}

function normalizeOrigin(url) {
  try {
    const parsed = new URL(url);
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

function isProtectedUrl(url) {
  if (!url) return true;
  try {
    const { protocol } = new URL(url);
    return PROTECTED_PROTOCOLS.has(protocol);
  } catch {
    return true;
  }
}

function isProtectedDomain(hostname, protectedDomains) {
  if (!hostname || !Array.isArray(protectedDomains)) return false;
  const h = hostname.toLowerCase();
  return protectedDomains.some((domain) => {
    const d = domain.toLowerCase();
    return h === d || h.endsWith(`.${d}`);
  });
}

function normalizeDomain(input) {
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

function validateDomainInput(input) {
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

function validateTabUrl(url) {
  if (!url || url === '') {
    return { valid: false, hostname: null, origin: null, reason: 'empty',
      userMessage: 'This page cannot be reset. Open a website to use CleanCache.' };
  }
  if (isProtectedUrl(url)) {
    let protocol = '';
    try { protocol = new URL(url).protocol; } catch {}
    if (protocol === 'file:') {
      return { valid: false, hostname: null, origin: null, reason: 'file',
        userMessage: 'Local file pages cannot be reset by extensions.' };
    }
    return { valid: false, hostname: null, origin: null, reason: 'protected',
      userMessage: 'This page cannot be reset. Browser internal pages are protected from extensions.' };
  }
  const hostname = normalizeHostname(url);
  const origin = normalizeOrigin(url);
  if (!hostname || !origin) {
    return { valid: false, hostname: null, origin: null, reason: 'unparseable',
      userMessage: 'This page URL could not be parsed.' };
  }
  return { valid: true, hostname, origin, reason: 'ok', userMessage: '' };
}

describe('normalizeHostname', () => {
  test('lowercases hostname', () => {
    assert.equal(normalizeHostname('https://EXAMPLE.COM/path'), 'example.com');
  });

  test('handles www prefix', () => {
    assert.equal(normalizeHostname('HTTPS://WWW.Example.COM/test/'), 'www.example.com');
  });

  test('removes trailing dot', () => {
    assert.equal(normalizeHostname('https://example.com./path'), 'example.com');
  });

  test('handles port', () => {
    assert.equal(normalizeHostname('https://example.com:8080/path'), 'example.com');
  });

  test('returns null for invalid URL', () => {
    assert.equal(normalizeHostname('not-a-url'), null);
  });

  test('returns null for empty string', () => {
    assert.equal(normalizeHostname(''), null);
  });
});

describe('normalizeOrigin', () => {
  test('returns scheme + host', () => {
    assert.equal(normalizeOrigin('https://example.com/page?q=1'), 'https://example.com');
  });

  test('lowercases origin', () => {
    assert.equal(normalizeOrigin('HTTPS://EXAMPLE.COM/page'), 'https://example.com');
  });

  test('includes port in origin', () => {
    assert.equal(normalizeOrigin('https://example.com:8080/path'), 'https://example.com:8080');
  });

  test('distinguishes http from https', () => {
    const http = normalizeOrigin('http://example.com');
    const https = normalizeOrigin('https://example.com');
    assert.notEqual(http, https);
  });
});

describe('isProtectedUrl', () => {
  test('chrome:// is protected', () => {
    assert.equal(isProtectedUrl('chrome://settings'), true);
  });

  test('chrome-extension:// is protected', () => {
    assert.equal(isProtectedUrl('chrome-extension://abc123/popup.html'), true);
  });

  test('about:blank is protected', () => {
    assert.equal(isProtectedUrl('about:blank'), true);
  });

  test('about:config is protected', () => {
    assert.equal(isProtectedUrl('about:config'), true);
  });

  test('moz-extension:// is protected', () => {
    assert.equal(isProtectedUrl('moz-extension://abc/popup.html'), true);
  });

  test('edge:// is protected', () => {
    assert.equal(isProtectedUrl('edge://settings'), true);
  });

  test('view-source: is protected', () => {
    assert.equal(isProtectedUrl('view-source:https://example.com'), true);
  });

  test('devtools: is protected', () => {
    assert.equal(isProtectedUrl('devtools://devtools/bundled/inspector.html'), true);
  });

  test('file:// is protected', () => {
    assert.equal(isProtectedUrl('file:///C:/Users/user/test.html'), true);
  });

  test('https:// is NOT protected', () => {
    assert.equal(isProtectedUrl('https://example.com'), false);
  });

  test('http:// is NOT protected', () => {
    assert.equal(isProtectedUrl('http://example.com'), false);
  });

  test('null is protected', () => {
    assert.equal(isProtectedUrl(null), true);
  });

  test('empty string is protected', () => {
    assert.equal(isProtectedUrl(''), true);
  });
});

describe('validateTabUrl', () => {
  test('valid https URL', () => {
    const r = validateTabUrl('https://example.com/page?a=1');
    assert.equal(r.valid, true);
    assert.equal(r.hostname, 'example.com');
    assert.equal(r.origin, 'https://example.com');
    assert.equal(r.reason, 'ok');
  });

  test('chrome:// returns protected', () => {
    const r = validateTabUrl('chrome://settings');
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'protected');
  });

  test('about:blank returns empty', () => {
    const r = validateTabUrl('about:blank');
    assert.equal(r.valid, false);
  });

  test('null returns empty', () => {
    const r = validateTabUrl(null);
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'empty');
  });

  test('empty string returns empty', () => {
    const r = validateTabUrl('');
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'empty');
  });

  test('file:// returns file reason', () => {
    const r = validateTabUrl('file:///C:/test.html');
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'file');
  });

  test('edge://settings is protected', () => {
    const r = validateTabUrl('edge://settings');
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'protected');
  });

  test('moz-extension:// is protected', () => {
    const r = validateTabUrl('moz-extension://abc/popup.html');
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'protected');
  });

  test('HTTP and HTTPS give different origins', () => {
    const http = validateTabUrl('http://example.com');
    const https = validateTabUrl('https://example.com');
    assert.notEqual(http.origin, https.origin);
  });

  test('subdomain is distinct origin', () => {
    const main = validateTabUrl('https://example.com');
    const sub = validateTabUrl('https://app.example.com');
    assert.notEqual(main.origin, sub.origin);
    assert.notEqual(main.hostname, sub.hostname);
  });
});

describe('isProtectedDomain', () => {
  test('exact domain match', () => {
    assert.equal(isProtectedDomain('mybank.com', ['mybank.com']), true);
  });

  test('subdomain of protected domain', () => {
    assert.equal(isProtectedDomain('app.example.com', ['example.com']), true);
  });

  test('non-matching domain', () => {
    assert.equal(isProtectedDomain('google.com', ['mybank.com']), false);
  });

  test('empty list returns false', () => {
    assert.equal(isProtectedDomain('example.com', []), false);
  });

  test('empty hostname returns false', () => {
    assert.equal(isProtectedDomain('', ['example.com']), false);
  });

  test('case insensitive', () => {
    assert.equal(isProtectedDomain('MYBANK.COM', ['mybank.com']), true);
  });
});

describe('normalizeDomain', () => {
  test('bare domain', () => {
    assert.equal(normalizeDomain('example.com'), 'example.com');
  });

  test('URL input', () => {
    assert.equal(normalizeDomain('https://EXAMPLE.COM/path'), 'example.com');
  });

  test('with www', () => {
    assert.equal(normalizeDomain('www.example.com'), 'www.example.com');
  });

  test('null returns null', () => {
    assert.equal(normalizeDomain(null), null);
  });

  test('invalid returns null', () => {
    assert.equal(normalizeDomain('not valid domain!@#'), null);
  });
});

describe('validateDomainInput', () => {
  test('valid domain', () => {
    const r = validateDomainInput('example.com');
    assert.equal(r.valid, true);
    assert.equal(r.domain, 'example.com');
  });

  test('domain with subdomain', () => {
    const r = validateDomainInput('accounts.google.com');
    assert.equal(r.valid, true);
    assert.equal(r.domain, 'accounts.google.com');
  });

  test('empty input invalid', () => {
    const r = validateDomainInput('');
    assert.equal(r.valid, false);
  });

  test('null input invalid', () => {
    const r = validateDomainInput(null);
    assert.equal(r.valid, false);
  });

  test('invalid characters', () => {
    const r = validateDomainInput('not a domain!');
    assert.equal(r.valid, false);
  });
});
