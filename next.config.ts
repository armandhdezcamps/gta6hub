import type { NextConfig } from 'next';

const isProd = process.env.NODE_ENV === 'production';

/*
 * Política de seguridad de contenidos (CSP) de base: todo se sirve desde el propio dominio
 * (tipografías con next/font, imágenes en /media, teselas del mapa, imagen OG en /og).
 * - script-src necesita 'unsafe-inline' porque Next inserta scripts en línea para hidratar la página;
 *   pasar a nonces exigiría un proxy que genere uno por petición (ver docs/SECURITY_AUDIT.md).
 * - style-src necesita 'unsafe-inline' por los estilos en línea de React y de Leaflet.
 * - En desarrollo, Next usa eval y un WebSocket para la recarga en caliente.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isProd ? '' : ' ws: wss:'}`,
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // HSTS solo en producción: el navegador lo ignora en HTTP y en local no aporta nada.
  // Sin includeSubDomains ni preload hasta confirmar que todos los subdominios sirven HTTPS.
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    serverActions: { bodySizeLimit: '2mb' },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
