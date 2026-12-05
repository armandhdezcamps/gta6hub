import Link from 'next/link';
import { requirePermission } from '@/lib/auth';
import { all } from '@/lib/db';
import { listReports } from '@/lib/community';
import { relativeTime } from '@/lib/format';
import { REPORT_REASONS } from '@/lib/taxonomy';
import { moderateAction } from '@/app/actions/admin';
import styles from '../admin.module.css';

export const metadata = { title: 'Moderación' };

function Decision({ targetType, targetId, status }: { targetType: 'post' | 'comment'; targetId: number; status: string }) {
  const btn = (decision: string, label: string, danger = false) => (
    <form action={moderateAction}>
      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="targetId" value={targetId} />
      <input type="hidden" name="decision" value={decision} />
      <button type="submit" className={`btn btn--sm ${danger ? 'btn--danger' : ''}`}>
        {label}
      </button>
    </form>
  );
  return (
    <div className="cluster" style={{ ['--cluster' as string]: '0.5rem' }}>
      {status !== 'hidden' && btn('hide', 'Ocultar')}
      {status === 'hidden' && btn('restore', 'Restaurar')}
      {btn('dismiss', 'Desestimar denuncia')}
      {btn('remove', 'Eliminar', true)}
    </div>
  );
}

export default async function ModerationPage() {
  await requirePermission('community.moderate');
  const open = listReports('open');
  const closed = listReports('closed', 20);
  const hiddenPosts = all<{ id: number; title: string; username: string; updated_at: string }>(
    `SELECT p.id, p.title, u.username, p.updated_at FROM posts p JOIN users u ON u.id = p.user_id WHERE p.status = 'hidden' ORDER BY p.updated_at DESC LIMIT 50`,
  );

  // Agrupar denuncias por contenido denunciado.
  const groups = new Map<string, typeof open>();
  for (const r of open) groups.set(`${r.targetType}:${r.targetId}`, [...(groups.get(`${r.targetType}:${r.targetId}`) ?? []), r]);

  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <p className="t-label">Comunidad</p>
          <h1>Moderación</h1>
        </div>
        <p className="t-meta">{open.length} denuncias abiertas</p>
      </header>

      <section aria-labelledby="abiertas">
        <h2 id="abiertas" className="t-label">
          Cola de revisión
        </h2>
        {groups.size === 0 ? (
          <p className="t-muted t-small" style={{ padding: 'var(--s-5) 0' }}>
            No hay denuncias pendientes. Buen trabajo.
          </p>
        ) : (
          [...groups.values()].map((list) => {
            const r = list[0];
            return (
              <article key={`${r.targetType}:${r.targetId}`} className={styles.reportCard}>
                <div className="cluster">
                  <span className="t-kicker">{r.targetType === 'post' ? 'Publicación' : 'Comentario'}</span>
                  <span className={styles.status} data-s={r.targetStatus}>
                    {r.targetStatus === 'hidden' ? 'Oculto' : r.targetStatus === 'visible' ? 'Visible' : 'Eliminado'}
                  </span>
                  <span className="t-meta">de {r.author}</span>
                  <span className="t-meta">{list.length} denuncias</span>
                  {r.postId && (
                    <Link href={`/comunidad/${r.postId}`} target="_blank" className="t-meta link">
                      Ver en contexto ↗
                    </Link>
                  )}
                </div>
                <p className={styles.reportExcerpt}>{r.excerpt}</p>
                <ul role="list" className="t-small t-muted">
                  {list.map((x) => (
                    <li key={x.id}>
                      {REPORT_REASONS[x.reason]} · {x.reporter ?? 'usuario eliminado'} · {relativeTime(x.createdAt)}
                      {x.details && ` — «${x.details}»`}
                    </li>
                  ))}
                </ul>
                <Decision targetType={r.targetType} targetId={r.targetId} status={r.targetStatus} />
              </article>
            );
          })
        )}
      </section>

      <div className={styles.twoCol} style={{ marginTop: 'var(--s-8)' }}>
        <section aria-labelledby="ocultas">
          <h2 id="ocultas" className="t-label" style={{ marginBottom: 'var(--s-3)' }}>
            Publicaciones ocultas
          </h2>
          {hiddenPosts.length === 0 ? (
            <p className="t-muted t-small">Ninguna.</p>
          ) : (
            <table className={styles.table}>
              <tbody>
                {hiddenPosts.map((p) => (
                  <tr key={p.id}>
                    <td className={styles.titleCell}>
                      <Link href={`/comunidad/${p.id}`}>{p.title}</Link>
                    </td>
                    <td className="t-meta">{p.username}</td>
                    <td>
                      <Decision targetType="post" targetId={p.id} status="hidden" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section aria-labelledby="cerradas">
          <h2 id="cerradas" className="t-label" style={{ marginBottom: 'var(--s-3)' }}>
            Últimas resueltas
          </h2>
          {closed.length === 0 ? (
            <p className="t-muted t-small">Ninguna todavía.</p>
          ) : (
            <table className={styles.table}>
              <tbody>
                {closed.map((c) => (
                  <tr key={c.id}>
                    <td className="t-small">{c.excerpt.slice(0, 60)}</td>
                    <td className="t-meta">{c.status === 'resolved' ? 'Resuelta' : 'Desestimada'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
