

import { createWriteStream, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { deflateSync } from 'zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ICONS_DIR = join(ROOT, 'icons');

mkdirSync(ICONS_DIR, { recursive: true });

function crc32(buf) {
  let c = 0xFFFFFFFF;
  const table = crc32.table || (crc32.table = buildCrcTable());
  for (let i = 0; i < buf.length; i++) {
    c = table[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function buildCrcTable() {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c;
  }
  return t;
}

function chunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const len = Buffer.allocUnsafe(4);
  len.writeUInt32BE(data.length, 0);
  const crcData = Buffer.concat([typeBytes, data]);
  const crcBuf = Buffer.allocUnsafe(4);
  crcBuf.writeUInt32BE(crc32(crcData), 0);
  return Buffer.concat([len, typeBytes, data, crcBuf]);
}

function buildPNG(width, height, pixels) {
  
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  
  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  
  ihdr[9] = 6;  
  ihdr[10] = 0; 
  ihdr[11] = 0; 
  ihdr[12] = 0; 

  
  const scanlineSize = 1 + width * 4; 
  const raw = Buffer.allocUnsafe(height * scanlineSize);
  for (let y = 0; y < height; y++) {
    raw[y * scanlineSize] = 0; 
    for (let x = 0; x < width; x++) {
      const pi = (y * width + x) * 4;
      const ri = y * scanlineSize + 1 + x * 4;
      raw[ri]     = pixels[pi];     
      raw[ri + 1] = pixels[pi + 1]; 
      raw[ri + 2] = pixels[pi + 2]; 
      raw[ri + 3] = pixels[pi + 3]; 
    }
  }

  const compressed = deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function renderIcon(size) {
  const pixels = new Uint8Array(size * size * 4);

  
  function setPixel(x, y, r, g, b, a = 255) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = (y * size + x) * 4;
    
    const srcA = a / 255;
    const dstA = pixels[i + 3] / 255;
    const outA = srcA + dstA * (1 - srcA);
    if (outA === 0) return;
    pixels[i]     = Math.round((r * srcA + pixels[i]     * dstA * (1 - srcA)) / outA);
    pixels[i + 1] = Math.round((g * srcA + pixels[i + 1] * dstA * (1 - srcA)) / outA);
    pixels[i + 2] = Math.round((b * srcA + pixels[i + 2] * dstA * (1 - srcA)) / outA);
    pixels[i + 3] = Math.round(outA * 255);
  }

  
  function fillCircle(cx, cy, r, ri, rg, rb, ra = 255) {
    const minX = Math.max(0, Math.floor(cx - r - 1));
    const maxX = Math.min(size - 1, Math.ceil(cx + r + 1));
    const minY = Math.max(0, Math.floor(cy - r - 1));
    const maxY = Math.min(size - 1, Math.ceil(cy + r + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const alpha = Math.max(0, Math.min(1, r - dist + 0.5));
        if (alpha > 0) setPixel(x, y, ri, rg, rb, Math.round(ra * alpha));
      }
    }
  }

  
  function strokeCircle(cx, cy, r, thickness, sr, sg, sb, sa = 255) {
    const outer = r + thickness / 2;
    const inner = r - thickness / 2;
    const minX = Math.max(0, Math.floor(cx - outer - 1));
    const maxX = Math.min(size - 1, Math.ceil(cx + outer + 1));
    const minY = Math.max(0, Math.floor(cy - outer - 1));
    const maxY = Math.min(size - 1, Math.ceil(cy + outer + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const alpha = Math.max(0, Math.min(1, outer - dist + 0.5))
                    * Math.max(0, Math.min(1, dist - inner + 0.5));
        if (alpha > 0) setPixel(x, y, sr, sg, sb, Math.round(sa * alpha));
      }
    }
  }

  
  function strokeArc(cx, cy, r, thickness, startAngle, endAngle, sr, sg, sb, sa = 255) {
    const steps = Math.ceil(r * (endAngle - startAngle) * 2);
    const outer = r + thickness / 2;
    const inner = r - thickness / 2;
    const minX = Math.max(0, Math.floor(cx - outer - 1));
    const maxX = Math.min(size - 1, Math.ceil(cx + outer + 1));
    const minY = Math.max(0, Math.floor(cy - outer - 1));
    const maxY = Math.min(size - 1, Math.ceil(cy + outer + 1));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < inner - 1 || dist > outer + 1) continue;

        let angle = Math.atan2(dy, dx);
        if (angle < 0) angle += Math.PI * 2;

        
        let sa2 = startAngle % (Math.PI * 2);
        let ea2 = endAngle % (Math.PI * 2);
        if (sa2 < 0) sa2 += Math.PI * 2;
        if (ea2 < 0) ea2 += Math.PI * 2;

        let inArc = false;
        if (sa2 <= ea2) {
          inArc = angle >= sa2 && angle <= ea2;
        } else {
          inArc = angle >= sa2 || angle <= ea2;
        }

        if (!inArc) continue;

        const alpha = Math.max(0, Math.min(1, outer - dist + 0.5))
                    * Math.max(0, Math.min(1, dist - inner + 0.5));
        if (alpha > 0) setPixel(x, y, sr, sg, sb, Math.round(sa * alpha));
      }
    }
  }

  
  function drawArrow(ax, ay, angle, arrowSize, ar, ag, ab, aa = 255) {
    const pts = [
      [ax, ay],
      [
        ax + Math.cos(angle + Math.PI * 0.75) * arrowSize,
        ay + Math.sin(angle + Math.PI * 0.75) * arrowSize,
      ],
      [
        ax + Math.cos(angle - Math.PI * 0.75) * arrowSize,
        ay + Math.sin(angle - Math.PI * 0.75) * arrowSize,
      ],
    ];

    
    const [p0, p1, p2] = pts;
    const minY2 = Math.max(0, Math.floor(Math.min(p0[1], p1[1], p2[1])));
    const maxY2 = Math.min(size - 1, Math.ceil(Math.max(p0[1], p1[1], p2[1])));
    for (let y2 = minY2; y2 <= maxY2; y2++) {
      const minX2 = Math.max(0, Math.floor(Math.min(p0[0], p1[0], p2[0])));
      const maxX2 = Math.min(size - 1, Math.ceil(Math.max(p0[0], p1[0], p2[0])));
      for (let x2 = minX2; x2 <= maxX2; x2++) {
        
        const d = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1]);
        if (Math.abs(d) < 0.001) continue;
        const w0 = ((p1[1] - p2[1]) * (x2 - p2[0]) + (p2[0] - p1[0]) * (y2 - p2[1])) / d;
        const w1 = ((p2[1] - p0[1]) * (x2 - p2[0]) + (p0[0] - p2[0]) * (y2 - p2[1])) / d;
        const w2 = 1 - w0 - w1;
        if (w0 >= -0.01 && w1 >= -0.01 && w2 >= -0.01) {
          setPixel(x2, y2, ar, ag, ab, aa);
        }
      }
    }
  }

  const s = size;
  const cx = s / 2, cy = s / 2;

  
  
  const bgR = 79, bgG = 70, bgB = 229;
  const radius = s * 0.22;

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      
      const dx = Math.abs(x - cx) - (s / 2 - radius - 0.5);
      const dy = Math.abs(y - cy) - (s / 2 - radius - 0.5);
      const dist = Math.sqrt(
        Math.max(0, dx) * Math.max(0, dx) + Math.max(0, dy) * Math.max(0, dy)
      ) - radius;
      const alpha = Math.max(0, Math.min(1, -dist + 0.5));
      if (alpha > 0) {
        
        const gradFactor = 1 + (1 - (x + y) / (s * 2)) * 0.15;
        const r = Math.min(255, Math.round(bgR * gradFactor));
        const g = Math.min(255, Math.round(bgG * gradFactor));
        const b = Math.min(255, Math.round(bgB * gradFactor));
        setPixel(x, y, r, g, b, Math.round(alpha * 255));
      }
    }
  }

  
  const arcR = s * 0.27;
  const arcThick = Math.max(1.2, s * 0.09);
  const arrowSz = Math.max(1.5, s * 0.10);

  
  strokeArc(cx, cy, arcR, arcThick,
    Math.PI * 0.1, Math.PI * 1.1,
    255, 255, 255, 240);

  
  strokeArc(cx, cy, arcR, arcThick,
    Math.PI * 1.1, Math.PI * 2.1,
    255, 255, 255, 240);

  
  const ta1x = cx + Math.cos(Math.PI * 0.1) * arcR;
  const ta1y = cy + Math.sin(Math.PI * 0.1) * arcR;
  drawArrow(ta1x, ta1y, Math.PI * 0.1 - Math.PI / 2, arrowSz, 255, 255, 255, 240);

  
  const ta2x = cx + Math.cos(Math.PI * 1.1) * arcR;
  const ta2y = cy + Math.sin(Math.PI * 1.1) * arcR;
  drawArrow(ta2x, ta2y, Math.PI * 1.1 + Math.PI / 2, arrowSz, 255, 255, 255, 240);

  
  if (size >= 32) {
    fillCircle(cx, cy, s * 0.06, 255, 255, 255, 200);
  }

  return pixels;
}

const SIZES = [16, 32, 48, 96, 128];

for (const size of SIZES) {
  const pixels = renderIcon(size);
  const pngData = buildPNG(size, size, pixels);
  const outPath = join(ICONS_DIR, `icon${size}.png`);
  const ws = createWriteStream(outPath);
  ws.write(pngData);
  ws.end();
  console.log(`✓ Generated icon${size}.png (${pngData.length} bytes)`);
}

import { writeFileSync } from 'fs';

const sourceSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <!-- Background -->
  <rect x="0" y="0" width="128" height="128" rx="28" fill="#4f46e5"/>
  <!-- Top arc -->
  <path d="M 64 30 A 34 34 0 0 0 30 64" fill="none" stroke="white" stroke-width="11" stroke-linecap="round"/>
  <!-- Bottom arc -->
  <path d="M 64 98 A 34 34 0 0 0 98 64" fill="none" stroke="white" stroke-width="11" stroke-linecap="round"/>
  <!-- Arrow head top -->
  <polygon points="64,18 53,32 75,32" fill="white" opacity="0.94"/>
  <!-- Arrow head bottom -->
  <polygon points="64,110 53,96 75,96" fill="white" opacity="0.94"/>
  <!-- Center dot -->
  <circle cx="64" cy="64" r="7" fill="white" opacity="0.78"/>
</svg>`;

writeFileSync(join(ICONS_DIR, 'source-icon.svg'), sourceSvg, 'utf8');
console.log('✓ Generated source-icon.svg');
console.log('\nAll icons generated successfully.');
