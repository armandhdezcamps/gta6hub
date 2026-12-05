import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/perfil', '/entrar', '/registro', '/buscar', '/comunidad/nuevo'] }],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
