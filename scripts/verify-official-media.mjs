#!/usr/bin/env node
/**
 * Comprueba que el material oficial de Rockstar Games que espera el registro está presente
 * y es exactamente el mismo fichero (SHA-256). Ese material no se publica en el repositorio:
 * se descarga de la galería oficial (ver README → «Material oficial»).
 *
 *   node scripts/verify-official-media.mjs
 *
 * Solo lectura. Código de salida 0 si todo está, 1 si falta algo o no coincide.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/lib/assets/registry.json'), 'utf8'));
const official = registry.filter((a) => a.provenance === 'rockstar-official' && a.allowedUse !== 'excluded');

let ok = 0;
const missing = [];
const mismatched = [];
for (const a of official) {
  const file = path.join(ROOT, a.path);
  if (!fs.existsSync(file)) {
    missing.push(a.path);
    continue;
  }
  const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  if (hash === a.sha256) ok++;
  else mismatched.push(a.path);
}

const tiles = fs.existsSync(path.join(ROOT, 'data/map-tiles/leonida/0/0/0.jpg'));
const archives = [...new Set(official.map((a) => a.source.archive).filter(Boolean))];

console.log(`Material oficial esperado: ${official.length} ficheros`);
console.log(`  correctos:      ${ok}`);
console.log(`  ausentes:       ${missing.length}`);
console.log(`  no coinciden:   ${mismatched.length}`);
console.log(`Teselas del mapa: ${tiles ? 'generadas' : 'no generadas (node scripts/build-map-tiles.mjs)'}`);
if (mismatched.length) console.log(`\nNo coinciden (primeros 10):\n  ${mismatched.slice(0, 10).join('\n  ')}`);
if (missing.length) {
  console.log(`\nAusentes (primeros 10):\n  ${missing.slice(0, 10).join('\n  ')}`);
  console.log(`\nDescarga los archivos oficiales y descomprímelos en la raíz del proyecto:\n  ${archives.join('\n  ')}`);
  console.log('Página oficial: https://www.rockstargames.com/VI/media');
}
if (missing.length || mismatched.length) {
  console.log('\nMientras tanto, usa OFFICIAL_MEDIA=off: la web funciona sin estas imágenes.');
  process.exit(1);
}
