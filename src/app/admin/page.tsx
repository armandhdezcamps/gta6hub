import Link from 'next/link';
import { can, recentAudit, requirePermission } from '@/lib/auth';
import { all, get } from '@/lib/db';
import { relativeTime } from '@/lib/format';
import { TYPE_LABELS } from '@/lib/taxonomy';
import { ENTRY_TYPES, type EntryType } from '@/lib/types';
import styles from './admin.module.css';

export const metadata = { title: 'Resumen' };

export default async function AdminHome({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  // Comprobación propia: el layout no se vuelve a ejecutar en navegaciones parciales, así que no basta con su guarda.
  const user = await requirePermission('admin.access');
  const denied = (await searchParams).denegado;
  const counts = all<{ type: EntryType; status: string; n: number }>('SELECT type, status, COUNT(*) AS n FROM entries GROUP BY type, status');
  const n = (t: EntryType, s: string) => counts.find((c) => c.type === t && c.status === s)?.n ?? 0;
  const openReports = get<{ n: number }>(`SELECT COUNT(*) AS n FROM reports WHERE status = 'open'`)?.n ?? 0;
  const hidden = get<{ n: number }>(`SELECT (SELECT COUNT(*) FROM posts WHERE status = 'hidden') + (SELECT COUNT(*) FROM comments WHERE status = 'hidden') AS n`)?.n ?? 0;
  const users = get<{ n: number }>('SELECT COUNT(*) AS n FROM users')?.n ?? 0;
  const demo = get<{ n: number }>(`SELECT COUNT(*) AS n FROM entries WHERE is_demo = 1 AND status = 'published'`)?.n ?? 0;
  const drafts = all<{ id: number; title: string; type: EntryType; updated_at: string }>(
    `SELECT id, title, type, updated_at FROM entries WHERE status = 'draft' ORDER BY updated_at DESC LIMIT 8`,
  );
  const log = can(user, 'users.manage') ? recentAudit(10) : [];

  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <p className="t-label">Administración</p>
          <h1>Resumen</h1>
        </div>
        {can(user, 'content.manage') && (
          <Link href="/admin/contenido/nuevo?tipo=news" className="btn btn--primary">
            Nueva noticia
          </Link>
        )}
      </header>
      {denied && (
        <div className="notice" style={{ marginBottom: 'var(--s-5)' }}>
          <span>No tienes permiso para esa sección con tu rol actual.</span>
        </div>
      )}
      <div className={styles.kpis}>
        {ENTRY_TYPES.map((t) => (
          <Link key={t} href={`/admin/contenido?tipo=${t}`} className={styles.kpi}>
            <span className="t-label">{t === 'location' ? 'Localizaciones' : TYPE_LABELS[t].plural}</span>
            <span className={styles.kpiValue}>{n(t, 'published')}</span>
            <span className="t-meta">
              {n(t, 'draft')} borradores · {n(t, 'archived')} archivadas
            </span>
          </Link>
        ))}
        <Link href="/admin/moderacion" className={styles.kpi}>
          <span className="t-label">Denuncias abiertas</span>
          <span className={styles.kpiValue} style={openReports ? { color: 'var(--c-coral)' } : undefined}>
            {openReports}
          </span>
          <span className="t-meta">{hidden} elementos ocultos</span>
        </Link>
        <div className={styles.kpi}>
          <span className="t-label">Usuarios</span>
          <span className={styles.kpiValue}>{users}</span>
          <span className="t-meta">cuentas registradas</span>
        </div>
      </div>

      {demo > 0 && (
        <div className="notice" style={{ marginBottom: 'var(--s-7)' }}>
          <span>
            <strong>{demo} entradas publicadas son de demostración</strong> (garaje y marcadores del mapa). Sustitúyelas por datos verificados o
            archívalas antes del lanzamiento público.
          </span>
        </div>
      )}

      <div className={styles.twoCol}>
        <section>
          <p className="t-label" style={{ marginBottom: 'var(--s-3)' }}>
            Borradores recientes
          </p>
          {drafts.length === 0 ? (
            <p className="t-muted t-small">No hay borradores pendientes.</p>
          ) : (
            <table className={styles.table}>
              <tbody>
                {drafts.map((d) => (
                  <tr key={d.id}>
                    <td className={styles.titleCell}>
                      <Link href={`/admin/contenido/${d.id}`}>{d.title}</Link>
                    </td>
                    <td className="t-meta">{TYPE_LABELS[d.type].singular}</td>
                    <td className="t-meta">{relativeTime(d.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        {log.length > 0 && (
          <section>
            <p className="t-label" style={{ marginBottom: 'var(--s-3)' }}>
              Actividad reciente
            </p>
            <table className={styles.table}>
              <tbody>
                {log.map((l) => (
                  <tr key={l.id}>
                    <td>{l.username ?? '—'}</td>
                    <td className="t-meta">{l.action}</td>
                    <td className="t-small t-muted">{l.target}</td>
                    <td className="t-meta">{relativeTime(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </>
  );
}
