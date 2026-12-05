import type { MetadataRoute } from 'next';
import { all } from '@/lib/db';
import { entryHref } from '@/lib/taxonomy';
import { absoluteUrl } from '@/lib/seo';
import type { EntryType } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const statics: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), changeFrequency: 'daily', priority: 1, lastModified: now },
    { url: absoluteUrl('/mapa'), changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/noticias'), changeFrequency: 'daily', priority: 0.9 },
    { url: absoluteUrl('/guias'), changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/personajes'), changeFrequency: 'monthly', priority: 0.8 },
    { url: absoluteUrl('/garaje'), changeFrequency: 'weekly', priority: 0.7 },
    { url: absoluteUrl('/secretos'), changeFrequency: 'weekly', priority: 0.8 },
    { url: absoluteUrl('/coleccionables'), changeFrequency: 'weekly', priority: 0.7 },
    { url: absoluteUrl('/comunidad'), changeFrequency: 'daily', priority: 0.6 },
    { url: absoluteUrl('/herramientas'), changeFrequency: 'monthly', priority: 0.5 },
    { url: absoluteUrl('/metodologia'), changeFrequency: 'yearly', priority: 0.3 },
  ];
  // Las entradas de demostración no se indexan.
  const entries = all<{ type: EntryType; slug: string; updated_at: string }>(
    `SELECT type, slug, updated_at FROM entries WHERE status = 'published' AND is_demo = 0 ORDER BY updated_at DESC`,
  ).map((e) => ({ url: absoluteUrl(entryHref(e.type, e.slug)), lastModified: new Date(e.updated_at) }));
  const cats = all<{ type: EntryType; slug: string }>(
    `SELECT c.type, c.slug FROM categories c WHERE c.type IN ('news','guide')
     AND EXISTS (SELECT 1 FROM entries e WHERE e.category_id = c.id AND e.status = 'published' AND e.is_demo = 0)`,
  ).map((c) => ({ url: absoluteUrl(`${c.type === 'news' ? '/noticias' : '/guias'}/categoria/${c.slug}`), changeFrequency: 'weekly' as const }));
  const posts = all<{ id: number; updated_at: string }>(`SELECT id, updated_at FROM posts WHERE status = 'visible' ORDER BY id DESC LIMIT 5000`).map(
    (p) => ({ url: absoluteUrl(`/comunidad/${p.id}`), lastModified: new Date(p.updated_at) }),
  );
  return [...statics, ...cats, ...entries, ...posts];
}
