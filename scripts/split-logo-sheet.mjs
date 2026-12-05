#!/usr/bin/env node
/**
 * Separa la lámina de logos secundarios en variantes individuales.
 * - No modifica el original (LOGOS_GTA/logos_secunadrios.png).
 * - Detecta cada diseño por componentes conexas del canal alfa (no a ojo),
 *   fusiona halos/brillos cercanos y recorta con margen de seguridad.
 * - Exporta PNG con transparencia real + WebP optimizado.
 *
 *   node scripts/split-logo-sheet.mjs [--dry]
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'LOGOS_GTA/logos_secunadrios.png';
const DRY = process.argv.includes('--dry');
const CELL = 4; // rejilla de análisis (px)
const ALPHA_MIN = 40; // ignora el halo casi invisible
const PAD = 10; // margen de seguridad alrededor del contorno

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const gw = Math.ceil(info.width / CELL);
const gh = Math.ceil(info.height / CELL);
const mask = new Uint8Array(gw * gh);
for (let y = 0; y < info.height; y++) {
  for (let x = 0; x < info.width; x++) {
    if (data[(y * info.width + x) * 4 + 3] > ALPHA_MIN) mask[Math.floor(y / CELL) * gw + Math.floor(x / CELL)] = 1;
  }
}

// Componentes conexas (8-vecindad) sobre la rejilla.
const seen = new Uint8Array(gw * gh);
let boxes = [];
for (let i = 0; i < mask.length; i++) {
  if (!mask[i] || seen[i]) continue;
  const stack = [i];
  seen[i] = 1;
  let x0 = gw, y0 = gh, x1 = 0, y1 = 0, n = 0;
  while (stack.length) {
    const j = stack.pop();
    const x = j % gw;
    const y = (j / gw) | 0;
    n++;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
        const k = ny * gw + nx;
        if (mask[k] && !seen[k]) { seen[k] = 1; stack.push(k); }
      }
  }
  if (n > 20) boxes.push({ x0: x0 * CELL, y0: y0 * CELL, x1: (x1 + 1) * CELL, y1: (y1 + 1) * CELL, n });
}

// Fusiona cajas que se solapan o están a < 24 px (letras separadas, brillos).
const near = (a, b, d = 24) => !(a.x1 + d < b.x0 || b.x1 + d < a.x0 || a.y1 + d < b.y0 || b.y1 + d < a.y0);
let merged = true;
while (merged) {
  merged = false;
  outer: for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++)
      if (near(boxes[i], boxes[j])) {
        const a = boxes[i], b = boxes[j];
        boxes[i] = { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), n: a.n + b.n };
        boxes.splice(j, 1);
        merged = true;
        break outer;
      }
}
boxes = boxes.filter((b) => (b.x1 - b.x0) * (b.y1 - b.y0) > 4000);
// Orden de lectura: por filas (tolerancia 120 px) y de izquierda a derecha.
boxes.sort((a, b) => (Math.abs(a.y0 - b.y0) < 120 ? a.x0 - b.x0 : a.y0 - b.y0));

const NAMES = [
  ['logo-vertical', 'logos'],
  ['logo-horizontal', 'logos'],
  ['avatar', 'social'],
  ['isotype', 'symbols'],
  ['logo-compact', 'logos'],
  ['logo-monochrome-stacked', 'logos'],
  ['logo-monochrome-horizontal', 'logos'],
  ['micro-logo', 'symbols'],
];

console.log(`${boxes.length} variantes detectadas`);
boxes.forEach((b, i) => console.log(i, NAMES[i]?.[0] ?? '?', JSON.stringify(b)));
if (DRY) process.exit(0);
if (boxes.length !== NAMES.length) {
  console.error(`Se esperaban ${NAMES.length} variantes. Revisa la lámina antes de exportar.`);
  process.exit(1);
}

const OUT = 'public/assets/brand';
for (const [i, b] of boxes.entries()) {
  const [name, folder] = NAMES[i];
  const left = Math.max(0, b.x0 - PAD);
  const top = Math.max(0, b.y0 - PAD);
  const width = Math.min(info.width, b.x1 + PAD) - left;
  const height = Math.min(info.height, b.y1 + PAD) - top;
  fs.mkdirSync(path.join(OUT, folder), { recursive: true });
  const base = sharp(SRC).extract({ left, top, width, height });
  await base.clone().png({ compressionLevel: 9 }).toFile(path.join(OUT, folder, `${name}.png`));
  await base.clone().webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(OUT, folder, `${name}.webp`));
  console.log(`→ ${folder}/${name} ${width}×${height}`);
}
