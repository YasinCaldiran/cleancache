

import {
  existsSync, readFileSync, readdirSync, statSync,
} from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

let passed = 0;
let failed = 0;
let warnings = 0;

function ok(msg) { console.log(`  ✓ ${msg}`); passed++; }
function fail(msg) { console.error(`  ✗ ${msg}`); failed++; }
function warn(msg) { console.warn(`  ⚠ ${msg}`); warnings++; }

function check(condition, msg) {
  if (condition) ok(msg); else fail(msg);
}

console.log('\n[1] Manifest JSON validity');

const manifests = [
  'manifests/manifest.chromium.json',
  'manifests/manifest.firefox.json',
  'manifests/manifest.safari.json',
];

const parsedManifests = {};

for (const mf of manifests) {
  const path = join(ROOT, mf);
  if (!existsSync(path)) { fail(`Missing: ${mf}`); continue; }
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8'));
    parsedManifests[mf] = parsed;
    ok(`Valid JSON: ${mf}`);
  } catch (e) {
    fail(`Invalid JSON: ${mf} — ${e.message}`);
  }
}

console.log('\n[2] Version consistency');

const versions = Object.entries(parsedManifests).map(([file, m]) => ({ file, version: m.version }));
const uniqueVersions = new Set(versions.map((v) => v.version));

if (uniqueVersions.size === 1) {
  ok(`All manifests at version ${[...uniqueVersions][0]}`);
} else {
  fail(`Version mismatch: ${versions.map((v) => `${v.file}=${v.version}`).join(', ')}`);
}

console.log('\n[3] Icon files');

const requiredIcons = ['icon16.png', 'icon32.png', 'icon48.png', 'icon96.png', 'icon128.png'];
for (const icon of requiredIcons) {
  const path = join(ROOT, 'icons', icon);
  if (existsSync(path)) {
    const size = statSync(path).size;
    check(size > 100, `icons/${icon} (${size} bytes)`);
  } else {
    fail(`Missing: icons/${icon} — run: node scripts/generate-icons.mjs`);
  }
}

console.log('\n[4] Dist directories');

const distTargets = ['chrome', 'edge', 'brave', 'opera', 'firefox', 'safari-source'];
for (const target of distTargets) {
  const path = join(ROOT, 'dist', target);
  if (existsSync(path)) {
    ok(`dist/${target}/`);
  } else {
    warn(`dist/${target}/ not found — run: npm run build`);
  }
}

console.log('\n[5] Required files in dist');

const requiredFiles = [
  'manifest.json',
  'background/background.js',
  'popup/popup.html',
  'popup/popup.css',
  'popup/popup.js',
  'options/options.html',
  'options/options.css',
  'options/options.js',
  'icons/icon16.png',
  'icons/icon128.png',
  'core/cleaner.js',
  'compatibility/api.js',
  'shared/constants.js',
];

const checkTarget = 'chrome';
for (const file of requiredFiles) {
  const path = join(ROOT, 'dist', checkTarget, file);
  if (existsSync(path)) {
    ok(`dist/${checkTarget}/${file}`);
  } else {
    warn(`Missing in dist: ${file} — run: npm run build`);
  }
}

console.log('\n[6] Remote script / resource checks');

const CRITICAL_REMOTE_PATTERNS = [
  
  /^\s*import\s+.*\s+from\s+['"]https?:\/\/(?!localhost|127\.0\.0\.1)/m,
  // <script src="https://...">
  /<script[^>]+src=["']https?:\/\/(?!localhost|127\.0\.0\.1)/i,
  
  /<link[^>]+href=["']https?:\/\/(?!localhost|127\.0\.0\.1)/i,
  // fetch("https:
  /fetch\(\s*["']https?:\/\/(?!localhost|127\.0\.0\.1)/,
  // Known CDN hostnames
  /cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|sentry\.io\/api|mixpanel\.com/i,
];

function scanFile(filePath) {
  if (filePath.endsWith('.md')) return;
  try {
    const content = readFileSync(filePath, 'utf8');
    for (const pattern of CRITICAL_REMOTE_PATTERNS) {
      if (pattern.test(content)) {
        fail(`Remote network call in ${filePath.replace(ROOT, '')} (pattern: ${pattern.source.slice(0, 60)})`);
        return;
      }
    }
  } catch {
    // ignore unreadable
  }
}

function walkDir(dir) {
  if (!existsSync(dir)) return;
  const entries = readdirSync(dir);
  for (const entry of entries) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (['node_modules', '.git', 'dist', 'release'].includes(entry)) continue;
      walkDir(full);
    } else if (entry.endsWith('.js') || entry.endsWith('.html') || entry.endsWith('.css')) {
      scanFile(full);
    }
  }
}

walkDir(join(ROOT, 'src'));
ok('Source files scanned for remote references');

// ─── 7. Source Code Warnings ──────────────────────────────────────────────────

console.log('\n[7] Source code quality checks (warnings only)');

const WARN_PATTERNS = [
  { pattern: /\bTODO\b/i, label: 'TODO comment' },
  { pattern: /\bFIXME\b/i, label: 'FIXME comment' },
  { pattern: /\bconsole\.log\b/, label: 'console.log (remove for production)' },
  { pattern: /\beval\s*\(/, label: 'eval() — security risk' },
  { pattern: /new\s+Function\s*\(/, label: 'new Function() — security risk' },
];

function warnScan(dir) {
  if (!existsSync(dir)) return;
  const entries = readdirSync(dir);
  for (const entry of entries) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (['node_modules', '.git', 'dist', 'release'].includes(entry)) continue;
      warnScan(full);
    } else if (entry.endsWith('.js')) {
      const content = readFileSync(full, 'utf8');
      for (const { pattern, label } of WARN_PATTERNS) {
        if (pattern.test(content)) {
          warn(`${label} in ${full.replace(ROOT, '')}`);
        }
      }
    }
  }
}

warnScan(join(ROOT, 'src'));

// ─── Summary ─────────────────────────────────────────────────────────────────

console.log('\n──────────────────────────────────────────');
console.log(`Verify complete: ${passed} passed, ${failed} failed, ${warnings} warnings`);

if (failed > 0) {
  console.error(`\n✗ Verification failed (${failed} error${failed > 1 ? 's' : ''})\n`);
  process.exit(1);
} else if (warnings > 0) {
  console.warn(`\n⚠ Verification passed with ${warnings} warning${warnings > 1 ? 's' : ''}\n`);
  process.exit(0);
} else {
  console.log('\n✓ All checks passed\n');
  process.exit(0);
}
