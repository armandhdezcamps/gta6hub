import { all, get, run } from './db';
import type { Category, Entry, EntryType, Media, Source, Spoiler, Verification } from './types';

/**
 * Consultas de contenido editorial. Todas devuelven objetos planos tipados.
 * Por defecto solo se exponen entradas publicadas; el panel de administración
 * usa `includeDrafts` explícitamente.
 */

interface EntryRow {
  id: number;
  type: EntryType;
  slug: string;
  locale: string;
  title: string;
  kicker: string;
  excerpt: string;
  body: string;
  status: Entry['status'];
  verification: Verification;
  spoiler: Spoiler;
  is_demo: number;
  featured: number;
  image_asset: string | null;
  data: string;
  sources: string;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  cat_id: number | null;
  cat_slug: string | null;
  cat_name: string | null;
  m_id: number | null;
  m_file: string | null;
  m_mime: string | null;
  m_width: number | null;
  m_height: number | null;
  m_alt: string | null;
  m_credit: string | null;
  m_license: string | null;
  m_source_url: string | null;
  author_name: string | null;
}

const SELECT = `
  SELECT e.*, c.id AS cat_id, c.slug AS cat_slug, c.name AS cat_name,
         m.id AS m_id, m.file AS m_file, m.mime AS m_mime, m.width AS m_width, m.height AS m_height,
         m.alt AS m_alt, m.credit AS m_credit, m.license AS m_license, m.source_url AS m_source_url,
         u.username AS author_name
  FROM entries e
  LEFT JOIN categories c ON c.id = e.category_id
  LEFT JOIN media m ON m.id = e.cover_id
  LEFT JOIN users u ON u.id = e.author_id`;

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapEntry<D = Record<string, unknown>>(r: EntryRow): Entry<D> {
  const cover: Media | null = r.m_id
    ? {
        id: r.m_id,
        file: r.m_file!,
        mime: r.m_mime!,
        width: r.m_width,
        height: r.m_height,
        alt: r.m_alt ?? '',
        credit: r.m_credit ?? '',
        license: r.m_license ?? '',
        source_url: r.m_source_url,
      }
    : null;
  return {
    id: r.id,
    type: r.type,
    slug: r.slug,
    locale: r.locale,
    title: r.title,
    kicker: r.kicker,
    excerpt: r.excerpt,
    body: r.body,
    status: r.status,
    verification: r.verification,
    spoiler: r.spoiler,
    isDemo: !!r.is_demo,
    featured: !!r.featured,
    data: parseJson<D>(r.data, {} as D),
    sources: parseJson<Source[]>(r.sources, []),
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
    category: r.cat_id ? { id: r.cat_id, slug: r.cat_slug!, name: r.cat_name! } : null,
    cover,
    imageAsset: r.image_asset ?? null,
    authorName: r.author_name,
    publishedAt: r.published_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export interface ListOptions {
  type: EntryType;
  category?: string;
  verification?: Verification;
  spoiler?: Spoiler;
  featured?: boolean;
  limit?: number;
  offset?: number;
  order?: 'recent' | 'title' | 'position';
  includeDrafts?: boolean;
  excludeIds?: number[];
}

export function listEntries<D = Record<string, unknown>>(opts: ListOptions): Entry<D>[] {
  const where: string[] = ['e.type = ?'];
  const params: (string | number)[] = [opts.type];
  if (!opts.includeDrafts) where.push(`e.status = 'published'`);
  if (opts.category) {
    where.push('c.slug = ?');
    params.push(opts.category);
  }
  if (opts.verification) {
    where.push('e.verification = ?');
    params.push(opts.verification);
  }
  if (opts.spoiler) {
    where.push('e.spoiler = ?');
    params.push(opts.spoiler);
  }
  if (opts.featured) where.push('e.featured = 1');
  if (opts.excludeIds?.length) {
    where.push(`e.id NOT IN (${opts.excludeIds.map(() => '?').join(',')})`);
    params.push(...opts.excludeIds);
  }
  const order =
    opts.order === 'title'
      ? 'e.title COLLATE NOCASE ASC'
      : opts.order === 'position'
        ? 'e.featured DESC, e.published_at ASC, e.id ASC'
        : 'COALESCE(e.published_at, e.updated_at) DESC, e.id DESC';
  const limit = opts.limit ?? 200;
  const offset = opts.offset ?? 0;
  return all<EntryRow>(
    `${SELECT} WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT ? OFFSET ?`,
    ...params,
    limit,
    offset,
  ).map((r) => mapEntry<D>(r));
}

export function countEntries(opts: Pick<ListOptions, 'type' | 'category' | 'verification' | 'spoiler'>): number {
  const where: string[] = ['e.type = ?', `e.status = 'published'`];
  const params: string[] = [opts.type];
  if (opts.category) {
    where.push('c.slug = ?');
    params.push(opts.category);
  }
  if (opts.verification) {
    where.push('e.verification = ?');
    params.push(opts.verification);
  }
  if (opts.spoiler) {
    where.push('e.spoiler = ?');
    params.push(opts.spoiler);
  }
  const row = get<{ n: number }>(
    `SELECT COUNT(*) AS n FROM entries e LEFT JOIN categories c ON c.id = e.category_id WHERE ${where.join(' AND ')}`,
    ...params,
  );
  return row?.n ?? 0;
}

/** ¿Hay contenido publicado y no de demostración? Las páginas de categoría vacías no se indexan. */
export function hasIndexableEntries(type: EntryType, opts: { category?: string; spoiler?: Spoiler } = {}): boolean {
  const where = ['e.type = ?', `e.status = 'published'`, 'e.is_demo = 0'];
  const params: string[] = [type];
  if (opts.category) {
    where.push('c.slug = ?');
    params.push(opts.category);
  }
  if (opts.spoiler) {
    where.push('e.spoiler = ?');
    params.push(opts.spoiler);
  }
  return !!get(`SELECT 1 FROM entries e LEFT JOIN categories c ON c.id = e.category_id WHERE ${where.join(' AND ')} LIMIT 1`, ...params);
}

export function getEntry<D = Record<string, unknown>>(
  type: EntryType,
  slug: string,
  opts: { includeDrafts?: boolean } = {},
): Entry<D> | null {
  const row = get<EntryRow>(
    `${SELECT} WHERE e.type = ? AND e.slug = ? ${opts.includeDrafts ? '' : `AND e.status = 'published'`} LIMIT 1`,
    type,
    slug,
  );
  return row ? mapEntry<D>(row) : null;
}

export function getEntryById<D = Record<string, unknown>>(id: number): Entry<D> | null {
  const row = get<EntryRow>(`${SELECT} WHERE e.id = ? LIMIT 1`, id);
  return row ? mapEntry<D>(row) : null;
}

export function getEntriesBySlugs<D = Record<string, unknown>>(type: EntryType, slugs: string[]): Entry<D>[] {
  if (!slugs.length) return [];
  const rows = all<EntryRow>(
    `${SELECT} WHERE e.type = ? AND e.status = 'published' AND e.slug IN (${slugs.map(() => '?').join(',')})`,
    type,
    ...slugs,
  ).map((r) => mapEntry<D>(r));
  return slugs.map((s) => rows.find((r) => r.slug === s)).filter((r): r is Entry<D> => !!r);
}

export function getCategories(type: EntryType): (Category & { count: number })[] {
  return all<Category & { count: number }>(
    `SELECT c.*, (SELECT COUNT(*) FROM entries e WHERE e.category_id = c.id AND e.status = 'published') AS count
     FROM categories c WHERE c.type = ? ORDER BY c.position, c.name`,
    type,
  );
}

export function getCategory(type: EntryType, slug: string): Category | undefined {
  return get<Category>('SELECT * FROM categories WHERE type = ? AND slug = ?', type, slug);
}

/** Relacionados: primero los de la misma categoría, después los más recientes del tipo. */
export function relatedEntries(entry: Entry<object>, limit = 3): Entry[] {
  const same = entry.category
    ? listEntries({ type: entry.type, category: entry.category.slug, excludeIds: [entry.id], limit })
    : [];
  if (same.length >= limit) return same;
  const rest = listEntries({
    type: entry.type,
    excludeIds: [entry.id, ...same.map((e) => e.id)],
    limit: limit - same.length,
  });
  return [...same, ...rest];
}

export interface SearchHit {
  id: number;
  type: EntryType;
  slug: string;
  title: string;
  excerpt: string;
  kicker: string;
  snippet: string;
}

/**
 * Búsqueda de texto completo (FTS5, insensible a tildes).
 * El fragmento marca coincidencias con \u0002…\u0003; se pintan con <Highlight>, nunca como HTML.
 */
export function searchEntries(query: string, limit = 20): SearchHit[] {
  const terms = query
    .normalize('NFKC')
    .replace(/["'*^():]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 0)
    .slice(0, 8);
  if (!terms.length) return [];
  const match = terms.map((t) => `"${t}"*`).join(' ');
  return all<SearchHit>(
    `SELECT e.id, e.type, e.slug, e.title, e.excerpt, e.kicker,
            snippet(entries_fts, 3, char(2), char(3), '…', 14) AS snippet
     FROM entries_fts f JOIN entries e ON e.id = f.rowid
     WHERE entries_fts MATCH ? AND e.status = 'published'
     ORDER BY bm25(entries_fts, 8.0, 3.0, 2.0, 1.0)
     LIMIT ?`,
    match,
    limit,
  ).map((h) => ({ ...h, snippet: cleanSnippet(h.snippet) }));
}

/** Quita la sintaxis Markdown del fragmento conservando los marcadores de coincidencia. */
function cleanSnippet(s: string): string {
  return s
    .replace(/:::\w*/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\(\/[^)\s]*\)/g, '')
    .replace(/[*`#>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function latestUpdate(): string | null {
  return get<{ t: string | null }>(`SELECT MAX(updated_at) AS t FROM entries WHERE status = 'published'`)?.t ?? null;
}

/**
 * Lo más leído: por visitas registradas. Si todavía no hay visitas suficientes,
 * devuelve la selección destacada y lo indica (byViews = false) para no presentarlo como ranking.
 */
export function mostRead(limit = 5): { entries: Entry[]; byViews: boolean } {
  const total = get<{ n: number }>(`SELECT COALESCE(SUM(views), 0) AS n FROM entries WHERE status = 'published'`)?.n ?? 0;
  const rows = all<EntryRow>(
    `${SELECT} WHERE e.status = 'published' AND e.is_demo = 0 AND e.type IN ('news','guide','character','secret')
     ORDER BY e.views DESC, e.featured DESC, e.published_at DESC LIMIT ?`,
    limit,
  );
  return { entries: rows.map((r) => mapEntry(r)), byViews: total >= 50 };
}

export function incrementViews(id: number) {
  run('UPDATE entries SET views = views + 1 WHERE id = ?', id);
}
