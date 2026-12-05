import { searchEntries } from '@/lib/content';
import { entryHref, TYPE_LABELS } from '@/lib/taxonomy';
import { json } from '@/lib/http';

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q')?.slice(0, 120) ?? '';
  if (q.trim().length < 2) return json({ ok: true, results: [] });
  const results = searchEntries(q, 12).map((h) => ({
    id: h.id,
    type: h.type,
    typeLabel: TYPE_LABELS[h.type].singular,
    title: h.title,
    excerpt: h.excerpt,
    snippet: h.snippet,
    href: entryHref(h.type, h.slug),
  }));
  return json({ ok: true, results }, { headers: { 'Cache-Control': 'private, max-age=30' } });
}
