import Link from 'next/link';
import type { Metadata } from 'next';
import { getEntry, relatedEntries } from '@/lib/content';
import { loadEntry } from '@/lib/page-data';
import { renderMarkdown, readingMinutes } from '@/lib/markdown';
import { articleJsonLd, entryMetadata } from '@/lib/seo';
import { formatDate } from '@/lib/format';
import { entryHref, VERIFICATION_META } from '@/lib/taxonomy';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Cover } from '@/components/editorial/Cover';
import { Sources } from '@/components/editorial/Sources';
import { PreviewBanner } from '@/components/editorial/PreviewBanner';
import { SpoilerBadge, VerificationBadge } from '@/components/ui/Badges';
import { JsonLd } from '@/components/ui/JsonLd';
import { MarkButton } from '@/components/ui/MarkButton';
import { Comments } from '@/components/community/Comments';
import styles from '../news.module.css';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getEntry('news', (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

export default async function NewsArticle({ params }: Props) {
  const { slug } = await params;
  const { entry, preview } = await loadEntry('news', slug);
  const { html } = renderMarkdown(entry.body);
  const related = relatedEntries(entry, 4);
  const path = entryHref('news', entry.slug);

  return (
    <>
      {preview && <PreviewBanner id={entry.id} status={entry.status} />}
      {!preview && <JsonLd data={articleJsonLd(entry)} />}
      <article className={`surface-paper ${styles.article}`}>
        <div className="wrap">
          <Breadcrumbs
            items={[
              { name: 'Noticias', path: '/noticias' },
              ...(entry.category ? [{ name: entry.category.name, path: `/noticias/categoria/${entry.category.slug}` }] : []),
              { name: entry.title, path },
            ]}
          />
          <header className={styles.articleHead}>
            <div className={styles.articleKicker}>
              <p className="t-kicker">{entry.kicker || entry.category?.name}</p>
              <VerificationBadge value={entry.verification} long />
              {entry.spoiler !== 'none' && <SpoilerBadge value={entry.spoiler} />}
            </div>
            <h1 className={`t-h1 ${styles.articleTitle}`}>{entry.title}</h1>
            <p className={`t-standfirst ${styles.standfirst}`}>{entry.excerpt}</p>
            <dl className={styles.byline}>
              <div>
                <dt>Publicado</dt>
                <dd>
                  <time dateTime={entry.publishedAt ?? undefined}>{formatDate(entry.publishedAt)}</time>
                </dd>
              </div>
              {entry.updatedAt !== entry.publishedAt && (
                <div>
                  <dt>Actualizado</dt>
                  <dd>
                    <time dateTime={entry.updatedAt}>{formatDate(entry.updatedAt)}</time>
                  </dd>
                </div>
              )}
              <div>
                <dt>Firma</dt>
                <dd>Redacción GTA6HUB</dd>
              </div>
              <div>
                <dt>Lectura</dt>
                <dd>{readingMinutes(entry.body)} min</dd>
              </div>
              <div>
                <dt>Fuente principal</dt>
                <dd>{entry.sources[0]?.label.split(' — ')[0] ?? 'Redacción'}</dd>
              </div>
            </dl>
          </header>

          {(entry.cover || entry.imageAsset) && (
            <div className={styles.articleCover}>
              <Cover entry={entry} ratio="21 / 9" priority showCredit sizes="100vw" />
            </div>
          )}

          <div className={styles.articleGrid}>
            <div>
              <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
              <div className={styles.after}>
                <Sources sources={entry.sources} updatedAt={entry.updatedAt} verification={entry.verification} surface="light" />
              </div>
              {!preview && (
                <div className={styles.after}>
                  <Comments targetType="entry" targetId={entry.id} path={path} />
                </div>
              )}
            </div>
            <aside className={styles.rail} aria-label="Información complementaria">
              <div className={styles.railSticky}>
                <div className="stack">
                  <p className="t-label">Estado de la información</p>
                  <VerificationBadge value={entry.verification} long />
                  <p className="t-small t-muted">{VERIFICATION_META[entry.verification].description}</p>
                  <Link href="/metodologia" className="t-meta link">
                    Cómo verificamos
                  </Link>
                </div>
                <MarkButton entryId={entry.id} kind="favorite" />
                {related.length > 0 && (
                  <div className={styles.related}>
                    <p className="t-label">Relacionado</p>
                    {related.map((r) => (
                      <Link key={r.id} href={entryHref(r.type, r.slug)} className={styles.relatedItem}>
                        <span className="t-meta">{formatDate(r.publishedAt, 'short')}</span>
                        <span>{r.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
