import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { can, getCurrentUser } from '@/lib/auth';
import { getPost } from '@/lib/community';
import { renderMarkdown, plainText } from '@/lib/markdown';
import { formatDate } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { POST_KINDS } from '@/lib/taxonomy';
import { REGIONS } from '@/lib/leonida';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Comments } from '@/components/community/Comments';
import { ReportButton } from '@/components/community/ReportButton';
import { VoteButtons } from '@/components/community/VoteButtons';
import { PublishedNotice } from './PublishedNotice';
import styles from '../comunidad.module.css';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = Number((await params).id);
  const post = Number.isInteger(id) ? getPost(id) : null;
  if (!post || post.status !== 'visible') return { robots: { index: false } };
  return pageMetadata({
    title: post.title,
    description: plainText(post.body).slice(0, 155),
    path: `/comunidad/${post.id}`,
    kicker: POST_KINDS[post.kind].label,
  });
}

export default async function PostPage({ params }: Props) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const user = await getCurrentUser();
  const post = getPost(id, user?.id);
  const mod = can(user, 'community.moderate');
  if (!post || post.status === 'removed' || (post.status === 'hidden' && !mod && post.userId !== user?.id)) notFound();
  const { html } = renderMarkdown(post.body, { ugc: true });
  const path = `/comunidad/${post.id}`;
  const region = REGIONS.find((r) => r.slug === post.region);

  return (
    <>
      <div className="wrap" style={{ paddingTop: 'var(--s-6)' }}>
        <Breadcrumbs
          items={[
            { name: 'Comunidad', path: '/comunidad' },
            { name: POST_KINDS[post.kind].plural, path: `/comunidad?tipo=${post.kind}` },
            { name: post.title, path },
          ]}
        />
      </div>
      <PublishedNotice />
      <article className={`wrap ${styles.thread}`}>
        <VoteButtons postId={post.id} score={post.score} myVote={post.myVote} signedIn={!!user} />
        <div>
          {post.status === 'hidden' && (
            <div className={`notice ${styles.hidden}`}>
              <span>
                <strong>Publicación oculta.</strong> Está pendiente de revisión por moderación y no es visible para el resto de usuarios.
              </span>
            </div>
          )}
          <header className={styles.threadHead}>
            <div className={styles.threadMeta}>
              <span className="t-kicker">{POST_KINDS[post.kind].label}</span>
              {region && (
                <Link href={`/mapa/${region.slug}`} className="t-meta link">
                  {region.name}
                </Link>
              )}
              <time dateTime={post.createdAt} className="t-meta">
                {formatDate(post.createdAt)}
              </time>
              <span className="t-meta">por {post.username}</span>
            </div>
            <h1 className="t-h1">{post.title}</h1>
            {post.kind === 'theory' && (
              <p className="t-small t-muted">Es una teoría de la comunidad: no es información confirmada por Rockstar ni por la redacción.</p>
            )}
          </header>
          <div className="prose prose--ugc" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="cluster" style={{ marginTop: 'var(--s-6)' }}>
            {user && user.id !== post.userId && <ReportButton targetType="post" targetId={post.id} />}
            {mod && (
              <Link href="/admin/moderacion" className="t-meta link">
                Abrir en moderación
              </Link>
            )}
          </div>
          <div style={{ marginTop: 'var(--s-8)' }}>
            {post.status === 'visible' ? (
              <Comments targetType="post" targetId={post.id} path={path} />
            ) : (
              <p className="t-muted">Los comentarios están cerrados mientras la publicación esté en revisión.</p>
            )}
          </div>
        </div>
      </article>
    </>
  );
}
