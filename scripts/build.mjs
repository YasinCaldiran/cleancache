

import {
  cpSync, rmSync, mkdirSync, existsSync, readdirSync, statSync,
  copyFileSync, readFileSync, writeFileSync,
} from 'fs';
import { join, dirname, relative } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const TARGETS = [
  { name: 'chrome',        manifest: 'manifest.chromium.json' },
  { name: 'edge',          manifest: 'manifest.chromium.json' },
  { name: 'brave',         manifest: 'manifest.chromium.json' },
  { name: 'opera',         manifest: 'manifest.chromium.json' },
  { name: 'firefox',       manifest: 'manifest.firefox.json'  },
  { name: 'safari-source', manifest: 'manifest.safari.json'   },
];

const SOURCE_DIRS = [
  'src/background',
  'src/popup',
  'src/options',
  'src/core',
  'src/compatibility',
  'src/shared',
  'icons',
];

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  const entries = readdirSync(src);
  for (const entry of entries) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    const stat = statSync(srcPath);
    if (stat.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

function clean(dir) {
  if (existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true });
  }
  mkdirSync(dir, { recursive: true });
}

console.log('CleanCache Build\n');

const distRoot = join(ROOT, 'dist');
mkdirSync(distRoot, { recursive: true });

for (const target of TARGETS) {
  const outDir = join(distRoot, target.name);
  clean(outDir);

  
  for (const srcDir of SOURCE_DIRS) {
    const srcPath = join(ROOT, srcDir);
    if (!existsSync(srcPath)) {
      console.warn(`  ⚠ Source directory not found: ${srcDir}`);
      continue;
    }
    
    const relDir = srcDir.startsWith('src/')
      ? srcDir.slice('src/'.length)
      : srcDir;
    const destPath = join(outDir, relDir);
    copyDir(srcPath, destPath);
  }

  
  const manifestSrc = join(ROOT, 'manifests', target.manifest);
  if (!existsSync(manifestSrc)) {
    console.error(`  ✗ Manifest not found: ${target.manifest}`);
    process.exit(1);
  }
  copyFileSync(manifestSrc, join(outDir, 'manifest.json'));

  console.log(`  ✓ dist/${target.name}/`);
}

console.log('\nBuild complete.\n');
console.log('To load unpacked:');
console.log('  Chrome:  chrome://extensions → Developer mode → Load unpacked → dist/chrome');
console.log('  Edge:    edge://extensions   → Developer mode → Load unpacked → dist/edge');
console.log('  Brave:   brave://extensions  → Developer mode → Load unpacked → dist/brave');
console.log('  Firefox: about:debugging → This Firefox → Load Temporary Add-on → dist/firefox/manifest.json');
console.log('  Safari:  See SAFARI_BUILD.md\n');
