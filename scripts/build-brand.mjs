#!/usr/bin/env node
/**
 * Genera los derivados de marca a partir de los originales de LOGOS_GTA (que no se tocan).
 * Requiere haber ejecutado antes scripts/split-logo-sheet.mjs.
 *
 * Derivados:
 *  - logos/logo-primary.{png,webp}         IMAGEN_PRINCIPAL recortado a su contenido (proporción intacta)
 *  - logos/logo-monochrome-*-black.*       inversión fiel de las versiones monocromas (fondos claros)
 *  - watermarks/watermark-{light,dark}.png versión monocroma al 28 % de opacidad
 *  - symbols/favicon-*.png, src/app/icon.png, src/app/apple-icon.png, src/app/favicon.ico
 *  - social/social-cover.png               1200×630 para Open Graph por defecto
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT = 'public/assets/brand';
const p = (...s) => path.join(OUT, ...s);
const ensure = (d) => fs.mkdirSync(d, { recursive: true });
['logos', 'symbols', 'social', 'watermarks', 'elements'].forEach((d) => ensure(p(d)));

/** Recorta márgenes transparentes respetando un umbral (el halo casi invisible no cuenta). */
async function trimAlpha(input, threshold = 40, pad = 12) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > threshold) {
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
      }
  const left = Math.max(0, x0 - pad);
  const top = Math.max(0, y0 - pad);
  return sharp(input).extract({
    left,
    top,
    width: Math.min(info.width, x1 + pad + 1) - left,
    height: Math.min(info.height, y1 + pad + 1) - top,
  });
}

/** Multiplica el canal alfa (para marcas de agua). */
async function fadeAlpha(input, factor) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) data[i] = Math.round(data[i] * factor);
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
}

// 1. Logo principal
const primary = await trimAlpha('LOGOS_GTA/IMAGEN_PRINCIPAL.png');
await primary.clone().png({ compressionLevel: 9 }).toFile(p('logos', 'logo-primary.png'));
await primary.clone().webp({ quality: 92, alphaQuality: 100 }).toFile(p('logos', 'logo-primary.webp'));
// Versión ligera para la web (ancho 960, suficiente para retina en cabeceras grandes)
await sharp(p('logos', 'logo-primary.png')).resize({ width: 960 }).webp({ quality: 90, alphaQuality: 100 }).toFile(p('logos', 'logo-primary-960.webp'));

// 2. Monocromas negras: inversión de color sin tocar el alfa
for (const name of ['logo-monochrome-stacked', 'logo-monochrome-horizontal']) {
  const src = p('logos', `${name}.png`);
  await sharp(src).negate({ alpha: false }).png({ compressionLevel: 9 }).toFile(p('logos', `${name}-black.png`));
  await sharp(src).negate({ alpha: false }).webp({ quality: 92, alphaQuality: 100 }).toFile(p('logos', `${name}-black.webp`));
}
const microSrc = p('symbols', 'micro-logo.png');
await sharp(microSrc).negate({ alpha: false }).png().toFile(p('symbols', 'micro-logo-black.png'));

// 3. Marcas de agua (solo para material propio: nunca sobre imágenes de Rockstar)
const wmLight = await fadeAlpha(p('logos', 'logo-monochrome-stacked.png'), 0.28);
await wmLight.png().toFile(p('watermarks', 'watermark-light.png'));
const wmDark = await fadeAlpha(p('logos', 'logo-monochrome-stacked-black.png'), 0.28);
await wmDark.png().toFile(p('watermarks', 'watermark-dark.png'));

// 4. Iconos: isotipo «6» centrado en un cuadrado transparente
async function squareIcon(src, size, padRatio, bg = { r: 0, g: 0, b: 0, alpha: 0 }) {
  const inner = Math.round(size * (1 - padRatio * 2));
  const resized = await sharp(src).resize({ width: inner, height: inner, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: bg } }).composite([{ input: resized, gravity: 'center' }]);
}
for (const size of [32, 48, 192, 512]) {
  await (await squareIcon(p('symbols', 'isotype.png'), size, 0.04)).png().toFile(p('symbols', `favicon-${size}.png`));
}
// El isotipo original mide 232×264: 192 px es el mayor tamaño sin ampliar. favicon-512 existe solo
// porque el manifiesto PWA lo exige y está ampliado (documentado en BRAND_ASSET_INVENTORY).
fs.copyFileSync(p('symbols', 'favicon-192.png'), 'src/app/icon.png');
// favicon.ico real (contenedor ICO con PNG de 16, 32 y 48 px), para clientes que lo piden en la raíz.
{
  const sizes = [16, 32, 48];
  const pngs = await Promise.all(sizes.map(async (s) => (await squareIcon(p('symbols', 'isotype.png'), s, 0.04)).png().toBuffer()));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reservado
  header.writeUInt16LE(1, 2); // tipo: icono
  header.writeUInt16LE(sizes.length, 4);
  const dir = Buffer.alloc(16 * sizes.length);
  let offset = header.length + dir.length;
  sizes.forEach((s, i) => {
    const e = i * 16;
    dir.writeUInt8(s, e); // ancho
    dir.writeUInt8(s, e + 1); // alto
    dir.writeUInt8(0, e + 2); // paleta
    dir.writeUInt8(0, e + 3); // reservado
    dir.writeUInt16LE(1, e + 4); // planos
    dir.writeUInt16LE(32, e + 6); // bits por píxel
    dir.writeUInt32LE(pngs[i].length, e + 8);
    dir.writeUInt32LE(offset, e + 12);
    offset += pngs[i].length;
  });
  fs.writeFileSync('src/app/favicon.ico', Buffer.concat([header, dir, ...pngs]));
}
// Icono de acceso en iOS: el avatar sobre negro (iOS no admite transparencia)
await (await squareIcon(p('social', 'avatar.png'), 180, 0.06, { r: 10, g: 11, b: 14, alpha: 1 })).png().toFile('src/app/apple-icon.png');
await (await squareIcon(p('social', 'avatar.png'), 512, 0.04, { r: 10, g: 11, b: 14, alpha: 1 })).png().toFile(p('social', 'avatar-512.png'));

// 5. Portada social 1200×630: logo principal sobre negro profundo, sin efectos añadidos
const logoForCover = await sharp(p('logos', 'logo-primary.png')).resize({ width: 760 }).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: { r: 10, g: 11, b: 14, alpha: 1 } } })
  .composite([{ input: logoForCover, gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toFile(p('social', 'social-cover.png'));

const list = [];
for (const dir of ['logos', 'symbols', 'social', 'watermarks']) {
  for (const f of fs.readdirSync(p(dir))) {
    const m = await sharp(p(dir, f)).metadata();
    list.push(`${dir}/${f} ${m.width}×${m.height} alfa:${m.hasAlpha ? 'sí' : 'no'} ${Math.round(fs.statSync(p(dir, f)).size / 1024)} KB`);
  }
}
console.log(list.join('\n'));
