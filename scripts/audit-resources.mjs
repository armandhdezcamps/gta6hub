#!/usr/bin/env node
/**
 * Auditoría de recursos del repositorio (solo lectura: no modifica ningún original).
 * Recorre las carpetas de recursos, mide cada fichero (formato, tamaño, resolución,
 * canal alfa) y calcula su SHA-256 para detectar duplicados exactos.
 *
 *   node scripts/audit-resources.mjs  →  data/resource-audit.json
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const ROOT = process.cwd();
const SKIP = new Set(['node_modules', '.next', 'src', 'data', 'public', '.claude', 'scripts', 'docs']);
const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg', '.ico']);

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (dir === ROOT && (SKIP.has(name) || name.startsWith('.'))) continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const files = walk(ROOT).filter((f) => !/\.(ts|tsx|json|lock)$/.test(f) || f.includes('RESOURCE_STARTER'));
const rows = [];
for (const file of files) {
  const rel = path.relative(ROOT, file);
  const ext = path.extname(file).toLowerCase();
  const buf = fs.readFileSync(file);
  const row = {
    path: rel,
    name: path.basename(file),
    ext: ext || '(sin extensión)',
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  };
  if (IMAGE_EXT.has(ext) && ext !== '.svg') {
    try {
      const m = await sharp(buf).metadata();
      row.width = m.width;
      row.height = m.height;
      row.format = m.format;
      row.channels = m.channels;
      row.hasAlpha = !!m.hasAlpha;
      if (m.hasAlpha) {
        // ¿El canal alfa se usa de verdad? Mínimo alfa de las cuatro esquinas.
        const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        const at = (x, y) => data[(y * info.width + x) * 4 + 3];
        row.cornerAlpha = Math.max(at(0, 0), at(info.width - 1, 0), at(0, info.height - 1), at(info.width - 1, info.height - 1));
        let transparent = 0;
        for (let i = 3; i < data.length; i += 4 * 97) if (data[i] < 10) transparent++;
        row.transparentRatio = +(transparent / (data.length / (4 * 97))).toFixed(3);
      }
    } catch (err) {
      row.error = String(err.message || err);
    }
  }
  rows.push(row);
}

// Duplicados exactos por hash.
const byHash = new Map();
for (const r of rows) byHash.set(r.sha256, [...(byHash.get(r.sha256) ?? []), r.path]);
for (const r of rows) {
  const same = byHash.get(r.sha256).filter((p) => p !== r.path);
  if (same.length) r.duplicates = same;
}

fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data', 'resource-audit.json'), JSON.stringify(rows, null, 2));
const totalBytes = rows.reduce((s, r) => s + r.bytes, 0);
console.log(`${rows.length} ficheros · ${(totalBytes / 1048576).toFixed(1)} MB · duplicados exactos: ${rows.filter((r) => r.duplicates).length}`);
