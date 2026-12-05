import Link from 'next/link';
import type { Metadata } from 'next';
import { getEntry, listEntries, relatedEntries } from '@/lib/content';
import { loadEntry } from '@/lib/page-data';
import { renderMarkdown, readingMinutes } from '@/lib/markdown';
import { articleJsonLd, entryMetadata } from '@/lib/seo';
import { formatDate } from '@/lib/format';
import { entryHref, SPOILER_META, VERIFICATION_META } from '@/lib/taxonomy';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Cover } from '@/components/editorial/Cover';
import { Sources } from '@/components/editorial/Sources';
import { PreviewBanner } from '@/components/editorial/PreviewBanner';
import { SpoilerBadge, VerificationBadge } from '@/components/ui/Badges';
import { JsonLd } from '@/components/ui/JsonLd';
import { MarkButton } from '@/components/ui/MarkButton';
import { Comments } from '@/components/community/Comments';
import styles from '../guides.module.css';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getEntry('guide', (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const { entry, preview } = await loadEntry('guide', slug);
  const { html, toc } = renderMarkdown(entry.body);
  const related = relatedEntries(entry, 3);
  const path = entryHref('guide', entry.slug);
  const all = listEntries({ type: 'guide', order: 'position' });
  const idx = all.findIndex((g) => g.id === entry.id);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;
  const isMission = ['misiones-principales', 'misiones-secundarias'].includes(entry.category?.slug ?? '');

  const tocList = (
    <ol role="list">
      {toc.map((t) => (
        <li key={t.id}>
          <a href={`#${t.id}`} className={styles.tocLink} data-level={t.level}>
            {t.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      {preview && <PreviewBanner id={entry.id} status={entry.status} />}
      {!preview && <JsonLd data={articleJsonLd(entry)} />}
      <article className={`wrap ${styles.article}`}>
        <Breadcrumbs
          items={[
            { name: 'Guías', path: '/guias' },
            ...(entry.category ? [{ name: entry.category.name, path: `/guias/categoria/${entry.category.slug}` }] : []),
            { name: entry.title, path },
          ]}
        />
        <header className={styles.head}>
          <div className={styles.headMeta}>
            <p className="t-kicker">{entry.kicker || entry.category?.name}</p>
            <SpoilerBadge value={entry.spoiler} />
            <span className="t-meta">{readingMinutes(entry.body)} min de lectura</span>
            <span className="t-meta">Actualizada el {formatDate(entry.updatedAt)}</span>
          </div>
          <h1 className={`t-h1 ${styles.title}`}>{entry.title}</h1>
          <p className="t-standfirst" style={{ maxWidth: '44ch' }}>
            {entry.excerpt}
          </p>
          {(entry.cover || entry.imageAsset) && <Cover entry={entry} ratio="24 / 9" priority showCredit sizes="100vw" />}
        </header>

        <div className={styles.layout}>
          {toc.length > 0 && (
            <nav className={styles.toc} aria-label="Apartados de la guía">
              <p className="t-label">En esta guía</p>
              {tocList}
            </nav>
          )}

          <div>
            {toc.length > 0 && (
              <details className={styles.tocMobile}>
                <summary>En esta guía ({toc.length} apartados)</summary>
                {tocList}
              </details>
            )}
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

            <div className={styles.after}>
              <Sources sources={entry.sources} updatedAt={entry.updatedAt} verification={entry.verification} />
            </div>

            {(prev || next) && (
              <nav className={styles.pager} aria-label="Guías anterior y siguiente">
                {prev ? (
                  <Link href={entryHref('guide', prev.slug)} className={styles.pagerLink} rel="prev">
                    <span className="t-meta">← Anterior</span>
                    <span>{prev.title}</span>
                  </Link>
                ) : (
                  <span />
                )}
                {next && (
                  <Link href={entryHref('guide', next.slug)} className={styles.pagerLink} rel="next">
                    <span className="t-meta">Siguiente →</span>
                    <span>{next.title}</span>
                  </Link>
                )}
              </nav>
            )}

            {!preview && (
              <div className={styles.after}>
                <Comments targetType="entry" targetId={entry.id} path={path} />
              </div>
            )}
          </div>

          <aside className={styles.rail} aria-label="Ficha de la guía">
            <div className={styles.railSticky}>
              <dl className={styles.facts}>
                <div>
                  <dt>Spoilers</dt>
                  <dd>
                    <SpoilerBadge value={entry.spoiler} />
                    <span className="t-small t-muted" style={{ display: 'block', marginTop: 4 }}>
                      {SPOILER_META[entry.spoiler].description}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Verificación</dt>
                  <dd>
                    <VerificationBadge value={entry.verification} long />
                    <span className="t-small t-muted" style={{ display: 'block', marginTop: 4 }}>
                      {VERIFICATION_META[entry.verification].description}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Publicada · Actualizada</dt>
                  <dd>
                    {formatDate(entry.publishedAt, 'short')} · {formatDate(entry.updatedAt, 'short')}
                  </dd>
                </div>
              </dl>
              <div className="cluster">
                <MarkButton entryId={entry.id} kind="favorite" size="sm" />
                {isMission && <MarkButton entryId={entry.id} kind="completed" size="sm" />}
              </div>
              {related.length > 0 && (
                <div className="stack" style={{ ['--stack' as string]: '0.75rem' }}>
                  <p className="t-label">Sigue leyendo</p>
                  {related.map((r) => (
                    <Link key={r.id} href={entryHref(r.type, r.slug)} className="link" style={{ display: 'block', fontWeight: 600 }}>
                      {r.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
