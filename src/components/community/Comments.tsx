import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { listComments } from '@/lib/community';
import { renderMarkdown } from '@/lib/markdown';
import { relativeTime } from '@/lib/format';
import { ROLE_LABELS } from '@/lib/taxonomy';
import { deleteCommentAction } from '@/app/actions/community';
import type { Role } from '@/lib/types';
import { CommentForm } from './CommentForm';
import { ReportButton } from './ReportButton';
import styles from './Comments.module.css';

/** Hilo de comentarios (servidor) + formulario (cliente). */
export async function Comments({ targetType, targetId, path }: { targetType: 'entry' | 'post'; targetId: number; path: string }) {
  const user = await getCurrentUser();
  const comments = listComments(targetType, targetId);
  return (
    <section className={styles.thread} aria-labelledby="comentarios">
      <header className={styles.head}>
        <h2 id="comentarios" className="t-h3">
          Comentarios <span className={styles.count}>{comments.length}</span>
        </h2>
        <Link href="/comunidad/normas" className="t-meta link">
          Normas de la comunidad
        </Link>
      </header>

      {comments.length === 0 ? (
        <p className={styles.none}>Todavía no hay comentarios. Si aportas algo, cita tu fuente o explica cómo lo has comprobado.</p>
      ) : (
        <ol role="list" className={styles.list}>
          {comments.map((c) => (
            <li key={c.id} id={`c${c.id}`} className={styles.comment}>
              <div className={styles.meta}>
                <span className={styles.author}>{c.username}</span>
                {c.role !== 'user' && <span className={styles.role}>{ROLE_LABELS[c.role as Role]}</span>}
                <time dateTime={c.createdAt} className="t-meta">
                  {relativeTime(c.createdAt)}
                </time>
              </div>
              <div className="prose prose--ugc" dangerouslySetInnerHTML={{ __html: renderMarkdown(c.body, { ugc: true }).html }} />
              <div className={styles.actions}>
                {user && user.id === c.userId ? (
                  <form action={deleteCommentAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="path" value={path} />
                    <button type="submit" className={styles.action}>
                      Eliminar
                    </button>
                  </form>
                ) : user ? (
                  <ReportButton targetType="comment" targetId={c.id} />
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      )}

      {user ? (
        <CommentForm targetType={targetType} targetId={targetId} path={path} username={user.username} />
      ) : (
        <p className={styles.signin}>
          <Link href={`/entrar?next=${encodeURIComponent(path)}`} className="link">
            Inicia sesión
          </Link>{' '}
          o{' '}
          <Link href={`/registro?next=${encodeURIComponent(path)}`} className="link">
            crea una cuenta
          </Link>{' '}
          para comentar.
        </p>
      )}
    </section>
  );
}
