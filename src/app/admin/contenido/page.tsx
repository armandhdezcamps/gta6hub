import Link from 'next/link';
import { requirePermission } from '@/lib/auth';
import { all } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { entryHref, TYPE_LABELS, VERIFICATION_META } from '@/lib/taxonomy';
import { ENTRY_TYPES, STATUSES, type EntryStatus, type EntryType, type Verification } from '@/lib/types';
import { setEntryStatusAction } from '@/app/actions/admin';
import styles from '../admin.module.css';

export const metadata = { title: 'Contenido' };

const STATUS_LABEL: Record<EntryStatus, string> = { draft: 'Borrador', published: 'Publicado', archived: 'Archivado' };

export default async function ContentList({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission('content.manage');
  const sp = await searchParams;
  const type = (ENTRY_TYPES as readonly string[]).includes(sp.tipo ?? '') ? (sp.tipo as EntryType) : 'news';
  const status = (STATUSES as readonly string[]).includes(sp.estado ?? '') ? (sp.estado as EntryStatus) : undefined;
  const q = (sp.q ?? '').trim().slice(0, 80);
  const rows = all<{
    id: number;
    slug: string;
    title: string;
    status: EntryStatus;
    verification: Verification;
    is_demo: number;
    featured: number;
    updated_at: string;
    cat: string | null;
  }>(
    `SELECT e.id, e.slug, e.title, e.status, e.verification, e.is_demo, e.featured, e.updated_at, c.name AS cat
     FROM entries e LEFT JOIN categories c ON c.id = e.category_id
     WHERE e.type = ? ${status ? 'AND e.status = ?' : ''} ${q ? 'AND e.title LIKE ?' : ''}
     ORDER BY e.updated_at DESC LIMIT 300`,
    type,
    ...(status ? [status] : []),
    ...(q ? [`%${q}%`] : []),
  );
  const label = type === 'location' ? 'Localizaciones' : TYPE_LABELS[type].plural;

  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <p className="t-label">Contenido</p>
          <h1>{label}</h1>
        </div>
        <Link href={`/admin/contenido/nuevo?tipo=${type}`} className="btn btn--primary">
          Nueva entrada
        </Link>
      </header>
      {sp.borrado && (
        <div className="notice notice--info" style={{ marginBottom: 'var(--s-5)' }}>
          <span>Entrada eliminada.</span>
        </div>
      )}
      <form className={styles.toolbar} method="get">
        <input type="hidden" name="tipo" value={type} />
        <input name="q" defaultValue={q} placeholder="Buscar por titular" className="input" style={{ maxWidth: 320, minHeight: 38 }} />
        <select name="estado" defaultValue={status ?? ''} className="select" style={{ maxWidth: 200, minHeight: 38 }}>
          <option value="">Todos los estados</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn--sm">
          Filtrar
        </button>
        <span className="t-meta">{rows.length} entradas</span>
      </form>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Titular</th>
              <th>Categoría</th>
              <th>Estado</th>
              <th>Verificación</th>
              <th>Actualizado</th>
              <th>
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="t-muted">
                  No hay entradas con estos filtros.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className={styles.titleCell}>
                  <Link href={`/admin/contenido/${r.id}`}>{r.title}</Link>
                  {r.is_demo ? <span className="demo-tag" style={{ marginLeft: 8 }}>Demo</span> : null}
                  {r.featured ? <span className="t-meta" style={{ marginLeft: 8 }}>★ destacada</span> : null}
                </td>
                <td className="t-small t-muted">{r.cat ?? '—'}</td>
                <td>
                  <span className={styles.status} data-s={r.status}>
                    {STATUS_LABEL[r.status]}
                  </span>
                </td>
                <td className="t-small t-muted">{VERIFICATION_META[r.verification].short}</td>
                <td className="t-meta">{formatDate(r.updated_at, 'numeric')}</td>
                <td>
                  <span className={styles.inline}>
                    <a href={entryHref(type, r.slug)} target="_blank" rel="noopener" className="t-meta link">
                      {r.status === 'published' ? 'Ver' : 'Previsualizar'}
                    </a>
                    <form action={setEntryStatusAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="status" value={r.status === 'published' ? 'draft' : 'published'} />
                      <button type="submit" className="t-meta link">
                        {r.status === 'published' ? 'Despublicar' : 'Publicar'}
                      </button>
                    </form>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
