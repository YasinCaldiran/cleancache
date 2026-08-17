

import {
  existsSync, mkdirSync, rmSync, readdirSync, statSync,
  createWriteStream, readFileSync,
} from 'fs';
import { join, dirname, basename } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const manifestPath = join(ROOT, 'manifests', 'manifest.chromium.json');
const VERSION = JSON.parse(readFileSync(manifestPath, 'utf8')).version;

const TARGETS = [
  { name: 'chrome',   label: 'Chrome'   },
  { name: 'edge',     label: 'Edge'     },
  { name: 'brave',    label: 'Brave'    },
  { name: 'opera',    label: 'Opera'    },
  { name: 'firefox',  label: 'Firefox'  },
];

const releaseDir = join(ROOT, 'release');
mkdirSync(releaseDir, { recursive: true });

const isWindows = process.platform === 'win32';

function zipDir(sourceDir, outputZip) {
  if (!existsSync(sourceDir)) {
    throw new Error(`Source directory not found: ${sourceDir}`);
  }

  
  if (existsSync(outputZip)) rmSync(outputZip);

  if (isWindows) {
    
    const src = sourceDir.replace(/\\/g, '\\\\');
    const dst = outputZip.replace(/\\/g, '\\\\');
    execSync(
      `powershell -NoProfile -Command "Compress-Archive -Path '${src}\\*' -DestinationPath '${dst}'"`,
      { stdio: 'pipe' }
    );
  } else {
    
    execSync(`zip -r "${outputZip}" .`, {
      cwd: sourceDir,
      stdio: 'pipe',
    });
  }
}

console.log(`CleanCache Package — v${VERSION}\n`);

let success = 0;
let fail = 0;

for (const target of TARGETS) {
  const sourceDir = join(ROOT, 'dist', target.name);
  const zipName = `CleanCache-${target.label}-v${VERSION}.zip`;
  const zipPath = join(releaseDir, zipName);

  if (!existsSync(sourceDir)) {
    console.warn(`  ⚠ Skipped ${target.label}: dist/${target.name}/ not found — run: npm run build`);
    fail++;
    continue;
  }

  try {
    zipDir(sourceDir, zipPath);
    const size = Math.round(statSync(zipPath).size / 1024);
    console.log(`  ✓ ${zipName} (${size} KB)`);
    success++;
  } catch (err) {
    console.error(`  ✗ Failed to package ${target.label}: ${err.message}`);
    fail++;
  }
}

console.log(`\nPackaged ${success} of ${TARGETS.length} targets`);

if (fail > 0) {
  console.warn(`${fail} target(s) skipped or failed.`);
}

console.log('\nSafari packaging requires macOS + Xcode. See SAFARI_BUILD.md.\n');
console.log(`Release files in: release/`);
