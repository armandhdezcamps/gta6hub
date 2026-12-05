import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';

/**
 * Imagen Open Graph (1200×630) con la identidad GTA6HUB: logo horizontal real (PNG con
 * transparencia), titular y la línea de marca. Sin fotografías de terceros.
 */
const LOGO = `data:image/png;base64,${fs.readFileSync(path.join(process.cwd(), 'public/assets/brand/logos/logo-horizontal.png')).toString('base64')}`;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get('t') ?? 'La publicación independiente de GTA VI').slice(0, 120);
  const kicker = (searchParams.get('k') ?? 'GTA6HUB').slice(0, 40);
  const size = title.length > 70 ? 58 : title.length > 40 ? 70 : 86;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0a0b0e', color: '#f4f0ea', padding: '60px 72px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} width={259} height={76} alt="" />
          <div style={{ fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: '#f114cc' }}>{kicker}</div>
        </div>
        {/* next/og (Satori) no lee WOFF2 y las fuentes del sitio solo existen en ese formato: se usa la Geist
            incluida en next/og, sin negrita sintética ni tracking negativo (provocaba espacios irregulares). */}
        <div style={{ fontSize: size, lineHeight: 1.08, maxWidth: 1020 }}>{title}</div>
        <div style={{ display: 'flex', height: 6, width: '100%', background: 'linear-gradient(90deg, #ae1de7, #f114cc 45%, #f733b1 70%, #fc9278)' }} />
      </div>
    ),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=86400' } },
  );
}
