import Link from 'next/link';
import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/auth';
import { countPosts, listPosts } from '@/lib/community';
import { pageMetadata } from '@/lib/seo';
import { relativeTime } from '@/lib/format';
import { POST_KINDS, type PostKind } from '@/lib/taxonomy';
import { REGIONS } from '@/lib/leonida';
import { FilterBar } from '@/components/editorial/FilterBar';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { VoteButtons } from '@/components/community/VoteButtons';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { Pagination, parsePage } from '@/components/ui/Pagination';
import styles from './comunidad.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Comunidad GTA 6: descubrimientos, teorías y preguntas',
  description: 'Comparte descubrimientos de GTA VI, debate teorías y resuelve dudas con otros jugadores, con moderación y spoilers siempre avisados.',
  path: '/comunidad',
  kicker: 'Comunidad',
});

const PER_PAGE = 20;
type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function ComunidadPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const kind = typeof sp.tipo === 'string' && sp.tipo in POST_KINDS ? (sp.tipo as PostKind) : undefined;
  const sort = sp.orden === 'votados' ? 'top' : 'recent';
  const page = parsePage(sp.pagina);
  const total = countPosts(kind);
  const posts = listPosts({ kind, sort, limit: PER_PAGE, offset: (page - 1) * PER_PAGE, viewerId: user?.id });
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    Object.entries({ tipo: kind, orden: sort === 'top' ? 'votados' : undefined, ...patch }).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `/comunidad?${s}` : '/comunidad';
  };

  return (
    <>
      <SectionMasthead
        crumbs={[{ name: 'Comunidad', path: '/comunidad' }]}
        kicker="Foro de jugadores"
        title="Comunidad"
        lede="Descubrimientos, teorías y preguntas. Si algo se reproduce y se verifica, pasa a la sección de secretos con su etiqueta."
        aside={
          <div className={styles.cta}>
            <Link href={user ? '/comunidad/nuevo' : '/entrar?next=/comunidad/nuevo'} className="btn btn--primary">
              <Icon name="plus" size={16} /> Nueva publicación
            </Link>
            <Link href="/comunidad/normas" className="t-meta link">
              Normas de la comunidad
            </Link>
          </div>
        }
      >
        <div className={styles.filters}>
          <FilterBar
            label="Tipo"
            items={[
              { href: qs({ tipo: undefined, pagina: undefined }), label: 'Todo', count: countPosts(), active: !kind },
              ...(Object.keys(POST_KINDS) as PostKind[]).map((k) => ({
                href: qs({ tipo: k, pagina: undefined }),
                label: POST_KINDS[k].plural,
                count: countPosts(k),
                active: kind === k,
              })),
            ]}
          />
          <FilterBar
            label="Orden"
            items={[
              { href: qs({ orden: undefined }), label: 'Recientes', active: sort === 'recent' },
              { href: qs({ orden: 'votados' }), label: 'Más votadas', active: sort === 'top' },
            ]}
          />
        </div>
      </SectionMasthead>

      <div className={`wrap ${styles.body}`}>
        {posts.length === 0 ? (
          <EmptyState
            title={kind ? `Aún no hay ${POST_KINDS[kind].plural.toLowerCase()}` : 'La comunidad está por estrenar'}
            action={{ href: user ? '/comunidad/nuevo' : '/registro?next=/comunidad/nuevo', label: user ? 'Publicar ahora' : 'Crear una cuenta' }}
          >
            <p>Sé la primera persona en publicar. Explica qué has visto, dónde y cómo puede reproducirse.</p>
          </EmptyState>
        ) : (
          <ol role="list" className={styles.list}>
            {posts.map((p) => (
              <li key={p.id} className={styles.post}>
                <VoteButtons postId={p.id} score={p.score} myVote={p.myVote} signedIn={!!user} />
                <Link href={`/comunidad/${p.id}`} className={styles.postLink}>
                  <span className={styles.postMeta}>
                    <span className="t-kicker">{POST_KINDS[p.kind].label}</span>
                    {p.region && <span className="t-meta">{REGIONS.find((r) => r.slug === p.region)?.name}</span>}
                  </span>
                  <span className={`${styles.postTitle} headline-link`}>{p.title}</span>
                  <span className="t-meta">
                    {p.username} · {relativeTime(p.createdAt)} · {p.commentCount} {p.commentCount === 1 ? 'comentario' : 'comentarios'}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
        <Pagination page={page} pages={Math.max(1, Math.ceil(total / PER_PAGE))} base={qs({})} />
      </div>
    </>
  );
}
