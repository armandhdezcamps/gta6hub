import type { MetadataRoute } from 'next';
import { absoluteUrl, SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/perfil', '/entrar', '/registro', '/buscar', '/comunidad/nuevo'] }],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: SITE_URL,
  };
}
