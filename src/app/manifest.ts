import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GTA6HUB — La publicación independiente de GTA VI',
    short_name: 'GTA6HUB',
    description: 'Mapa oficial de Leónida, guías, personajes, vehículos y noticias de GTA VI en español.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0b0e',
    theme_color: '#0a0b0e',
    lang: 'es',
    icons: [
      { src: '/assets/brand/symbols/favicon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/assets/brand/symbols/favicon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/assets/brand/social/avatar-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
