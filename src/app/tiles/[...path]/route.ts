import fs from 'node:fs';
import path from 'node:path';
import { officialMediaEnabled } from '@/lib/assets';

/**
 * Teselas del mapa oficial de Leónida: /tiles/leonida/{z}/{y}/{x}.jpg
 * Derivan de material de Rockstar, así que obedecen al mismo interruptor OFFICIAL_MEDIA.
 */
const ROOT = path.join(process.cwd(), 'data', 'map-tiles');

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  if (!officialMediaEnabled()) return new Response('No disponible', { status: 404 });
  if (parts.length !== 4 || !/^[a-z-]+$/.test(parts[0]) || !parts.slice(1, 3).every((p) => /^\d+$/.test(p)) || !/^\d+\.jpg$/.test(parts[3])) {
    return new Response('Petición no válida', { status: 400 });
  }
  try {
    const buf = fs.readFileSync(path.join(ROOT, ...parts));
    return new Response(new Uint8Array(buf), {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
