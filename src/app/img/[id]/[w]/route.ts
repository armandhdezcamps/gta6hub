import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { getAsset, isDisplayable, WIDTHS, type Width } from '@/lib/assets';

/**
 * Derivados optimizados: /img/{id}/{w}.webp
 * Se generan una vez desde el original (que no se toca) y se guardan en data/media-cache.
 * Respeta el interruptor de derechos: un recurso no publicable devuelve 404.
 */
const CACHE = path.join(process.cwd(), 'data', 'media-cache');

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; w: string }> }) {
  const { id, w: raw } = await params;
  const w = Number(raw.replace(/\.webp$/, '')) as Width;
  const asset = getAsset(id);
  if (!asset || !isDisplayable(asset) || !WIDTHS.includes(w)) return new Response('No disponible', { status: 404 });

  const target = Math.min(w, asset.width ?? w);
  const file = path.join(CACHE, `${asset.id}-${target}.webp`);
  let buf: Buffer;
  try {
    buf = fs.readFileSync(file);
  } catch {
    fs.mkdirSync(CACHE, { recursive: true });
    // Ruta tomada del registro (no de la petición). Los originales se leen en tiempo de ejecución,
    // así que se excluyen del trazado del bundle.
    buf = await sharp(path.join(/*turbopackIgnore: true*/ process.cwd(), asset.path), { limitInputPixels: false })
      .rotate()
      .resize({ width: target, withoutEnlargement: true })
      .webp({ quality: target >= 2048 ? 80 : 82, effort: 4 })
      .toBuffer();
    fs.writeFileSync(file, buf);
  }
  return new Response(new Uint8Array(buf), {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
