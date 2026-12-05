#!/usr/bin/env node
/**
 * Genera la pirámide de teselas del mapa oficial de Leónida (Rockstar Games).
 * Origen: GTAVI_Artwork_Wallpapers/Leonida_Map_and_Cover_Art_Poster/Leonida_Map_Poster_Printable.jpg
 * (5775×7900, no se modifica). Salida: data/map-tiles/leonida/{z}/{y}/{x}.jpg (esquema Google,
 * imagen anclada arriba a la izquierda). Las teselas se sirven por /tiles/… y respetan el
 * interruptor OFFICIAL_MEDIA, porque derivan de material de Rockstar.
 *
 *   node scripts/build-map-tiles.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'GTAVI_Artwork_Wallpapers/Leonida_Map_and_Cover_Art_Poster/Leonida_Map_Poster_Printable.jpg';
const OUT = 'data/map-tiles/leonida';
sharp.cache(false);

const meta = await sharp(SRC, { limitInputPixels: false }).metadata();
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const started = Date.now();
await sharp(SRC, { limitInputPixels: false })
  .jpeg({ quality: 82, mozjpeg: true })
  .tile({ size: 256, layout: 'google', background: { r: 0, g: 166, b: 200 } })
  .toFile(OUT);

const levels = fs.readdirSync(OUT).filter((d) => /^\d+$/.test(d)).map(Number).sort((a, b) => a - b);
let count = 0;
for (const z of levels) for (const y of fs.readdirSync(path.join(OUT, String(z)))) count += fs.readdirSync(path.join(OUT, String(z), y)).length;
const info = { source: SRC, width: meta.width, height: meta.height, tileSize: 256, minZoom: levels[0], maxZoom: levels.at(-1), tiles: count, builtAt: new Date().toISOString() };
fs.writeFileSync(path.join(OUT, 'tiles.json'), JSON.stringify(info, null, 2));
console.log(JSON.stringify(info), `${((Date.now() - started) / 1000).toFixed(1)} s`);
