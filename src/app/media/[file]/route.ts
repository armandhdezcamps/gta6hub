import fs from 'node:fs';
import path from 'node:path';
import { get } from '@/lib/db';
import { uploadsDir } from '@/lib/media';

/** Sirve imágenes subidas desde el panel. Solo ficheros registrados en la tabla media. */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = path.basename((await params).file);
  const row = get<{ file: string; mime: string }>('SELECT file, mime FROM media WHERE file = ?', name);
  if (!row) return new Response('No encontrado', { status: 404 });
  try {
    const buf = fs.readFileSync(path.join(uploadsDir(), row.file));
    return new Response(new Uint8Array(buf), {
      headers: {
        'Content-Type': row.mime,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'",
      },
    });
  } catch {
    return new Response('No encontrado', { status: 404 });
  }
}
