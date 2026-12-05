import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { communityStats, listPosts } from '@/lib/community';
import { markCounts, markedEntries } from '@/lib/marks';
import { formatDate, relativeTime } from '@/lib/format';
import { entryHref, POST_KINDS, ROLE_LABELS, TYPE_LABELS } from '@/lib/taxonomy';
import type { EntryType } from '@/lib/types';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { EmptyState } from '@/components/ui/EmptyState';
import { logoutAction } from '@/app/actions/auth';
import { BioForm, PasswordForm } from './ProfileForms';
import styles from './perfil.module.css';

export const metadata: Metadata = { title: 'Mi perfil', robots: { index: false } };

export default async function PerfilPage() {
  const user = await requireUser('/perfil');
  const marks = markCounts(user.id);
  const community = communityStats(user.id);
  const favorites = markedEntries(user.id, 'favorite');
  const posts = listPosts({ userId: user.id, status: 'all', limit: 10, viewerId: user.id });
  const groups = (['guide', 'news', 'character', 'vehicle', 'secret', 'location'] as EntryType[])
    .map((t) => ({ type: t, items: favorites.filter((f) => f.type === t) }))
    .filter((g) => g.items.length);

  const stats = [
    { label: 'Lugares visitados', value: marks.visited },
    { label: 'Coleccionables', value: marks.collected },
    { label: 'Misiones completadas', value: marks.completed },
    { label: 'Favoritos', value: marks.favorite },
    { label: 'Publicaciones', value: community.posts },
    { label: 'Votos recibidos', value: community.score },
    { label: 'Comentarios', value: community.comments },
  ];

  return (
    <>
      <SectionMasthead
        crumbs={[{ name: 'Mi perfil', path: '/perfil' }]}
        kicker={`${ROLE_LABELS[user.role]} · Miembro desde ${formatDate(user.createdAt)}`}
        title={user.username}
        lede={user.bio || 'Todavía no has escrito una presentación. Puedes hacerlo al final de esta página.'}
        aside={
          <form action={logoutAction}>
            <button type="submit" className="btn">
              Cerrar sesión
            </button>
          </form>
        }
      />
      <div className={`wrap ${styles.body}`}>
        <section aria-labelledby="estadisticas">
          <h2 id="estadisticas" className="t-label">
            Estadísticas personales
          </h2>
          <dl className={styles.stats}>
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd className="t-num">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className={styles.columns}>
          <section aria-labelledby="favoritos" className={styles.block}>
            <h2 id="favoritos" className="t-h2">
              Favoritos
            </h2>
            {groups.length === 0 ? (
              <EmptyState title="Sin favoritos todavía" action={{ href: '/guias', label: 'Explorar guías' }}>
                <p>Guarda guías, personajes, vehículos, expedientes o lugares del mapa con el botón «Añadir a favoritos».</p>
              </EmptyState>
            ) : (
              groups.map((g) => (
                <div key={g.type} className={styles.favGroup}>
                  <p className="t-label">{TYPE_LABELS[g.type].plural}</p>
                  <ul role="list">
                    {g.items.map((e) => (
                      <li key={e.id}>
                        <Link href={entryHref(e.type, e.slug)} className={styles.favItem}>
                          <span>{e.title}</span>
                          <span className="t-meta">{e.category?.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </section>

          <section aria-labelledby="publicaciones" className={styles.block}>
            <h2 id="publicaciones" className="t-h2">
              Mis publicaciones
            </h2>
            {posts.length === 0 ? (
              <EmptyState title="Aún no has publicado" action={{ href: '/comunidad/nuevo', label: 'Publicar' }} />
            ) : (
              <ul role="list">
                {posts.map((p) => (
                  <li key={p.id}>
                    <Link href={`/comunidad/${p.id}`} className={styles.favItem}>
                      <span>{p.title}</span>
                      <span className="t-meta">
                        {POST_KINDS[p.kind].label} · {p.score} votos · {relativeTime(p.createdAt)}
                        {p.status !== 'visible' && ' · en revisión'}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section aria-labelledby="ajustes" className={styles.settings}>
          <h2 id="ajustes" className="t-h2">
            Ajustes de la cuenta
          </h2>
          <div className={styles.columns}>
            <BioForm initial={user.bio} />
            <PasswordForm />
          </div>
          <p className="t-small t-muted">
            Correo de la cuenta: {user.email}. Para eliminar tu cuenta y todos tus datos, escríbenos desde la página de{' '}
            <Link href="/privacidad" className="link">
              privacidad
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
