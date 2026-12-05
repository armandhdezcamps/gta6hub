import Link from 'next/link';
import type { Metadata } from 'next';
import { getEntry, relatedEntries } from '@/lib/content';
import { loadEntry } from '@/lib/page-data';
import { renderMarkdown } from '@/lib/markdown';
import { articleJsonLd, entryMetadata } from '@/lib/seo';
import { formatDate } from '@/lib/format';
import { entryHref, PRECISION_META, SPOILER_META, VERIFICATION_META } from '@/lib/taxonomy';
import { REGIONS } from '@/lib/leonida';
import type { LocationData, SecretData } from '@/lib/types';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Sources } from '@/components/editorial/Sources';
import { Cover } from '@/components/editorial/Cover';
import { PreviewBanner } from '@/components/editorial/PreviewBanner';
import { SpoilerBadge } from '@/components/ui/Badges';
import { JsonLd } from '@/components/ui/JsonLd';
import { MarkButton } from '@/components/ui/MarkButton';
import { Comments } from '@/components/community/Comments';
import styles from '../secretos.module.css';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getEntry('secret', (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

export default async function SecretPage({ params }: Props) {
  const { slug } = await params;
  const { entry, preview } = await loadEntry<SecretData>('secret', slug);
  const d = entry.data;
  const { html } = renderMarkdown(entry.body);
  const related = relatedEntries(entry, 4);
  const path = entryHref('secret', entry.slug);
  const gated = entry.spoiler === 'major';
  const place = d.locationSlug ? getEntry<LocationData>('location', d.locationSlug) : null;
  const regionName = REGIONS.find((r) => r.slug === d.region)?.name ?? d.region;

  const content = (
    <>
      {d.evidence && d.evidence.length > 0 && (
        <section className="stack" aria-labelledby="pruebas">
          <h2 id="pruebas" className="t-label">
            Pruebas y fuentes del expediente
          </h2>
          <ol role="list" className={styles.evidence}>
            {d.evidence.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ol>
        </section>
      )}
      <div className="prose" style={{ marginTop: 'var(--s-7)' }} dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );

  return (
    <>
      {preview && <PreviewBanner id={entry.id} status={entry.status} />}
      {!preview && <JsonLd data={articleJsonLd(entry)} />}
      <article className={`wrap ${styles.dossier}`}>
        <Breadcrumbs
          items={[
            { name: 'Secretos', path: '/secretos' },
            ...(entry.category ? [{ name: entry.category.name, path: `/secretos?tipo=${entry.category.slug}` }] : []),
            { name: entry.title, path },
          ]}
        />
        <header className={styles.dossierHead}>
          <div className="stack" style={{ ['--stack' as string]: '1.25rem' }}>
            <div className="cluster">
              <p className="t-kicker">{entry.category?.name}</p>
              <SpoilerBadge value={entry.spoiler} />
              <span className="t-meta">Actualizado el {formatDate(entry.updatedAt)}</span>
            </div>
            <h1 className="t-h1" style={{ maxWidth: '24ch' }}>
              {entry.title}
            </h1>
            <p className="t-standfirst" style={{ maxWidth: '42ch' }}>
              {entry.excerpt}
            </p>
          </div>
          <div className={styles.stamp} data-v={entry.verification} role="img" aria-label={`Estado: ${VERIFICATION_META[entry.verification].label}`}>
            <span className={styles.stampCase}>{d.caseNumber}</span>
            <span className={styles.stampLabel}>{VERIFICATION_META[entry.verification].label}</span>
          </div>
        </header>

        <div className={styles.dossierBody}>
          <div>
            {gated ? (
              <details className={styles.gate}>
                <summary>
                  <span className="t-kicker" style={{ color: 'var(--warn)' }}>
                    Contiene spoilers importantes
                  </span>
                  <span className="t-h3">Pulsa para abrir el expediente</span>
                  <span className="t-small t-muted">{SPOILER_META.major.description}</span>
                </summary>
                <div className={styles.gateBody}>{content}</div>
              </details>
            ) : (
              content
            )}
            <div style={{ marginTop: 'var(--s-8)' }}>
              <Sources sources={entry.sources} updatedAt={entry.updatedAt} verification={entry.verification} />
            </div>
            {!preview && (
              <div style={{ marginTop: 'var(--s-8)' }}>
                <Comments targetType="entry" targetId={entry.id} path={path} />
              </div>
            )}
          </div>
          <aside className="stack" style={{ ['--stack' as string]: '2rem' }} aria-label="Información del expediente">
            {!gated && <Cover entry={entry} ratio="4 / 3" showCredit sizes="(min-width: 960px) 35vw, 100vw" />}
            <dl className={styles.fileCard}>
              <div>
                <dt>Expediente</dt>
                <dd>{d.caseNumber ?? '—'}</dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>{VERIFICATION_META[entry.verification].label}</dd>
              </div>
              <div>
                <dt>Localización</dt>
                <dd>
                  {place ? (
                    <Link href={entryHref('location', place.slug)} className="link">
                      {place.title}
                    </Link>
                  ) : (
                    (d.location ?? 'Pendiente')
                  )}
                </dd>
              </div>
              {regionName && (
                <div>
                  <dt>Región</dt>
                  <dd>{regionName}</dd>
                </div>
              )}
              <div>
                <dt>Coordenadas</dt>
                <dd>
                  {place?.data.grid
                    ? `Cuadrícula ${place.data.grid} · ${PRECISION_META[place.data.precision].label.toLowerCase()}`
                    : 'No aplica o pendiente'}
                </dd>
              </div>
              <div>
                <dt>Documentado el</dt>
                <dd>{d.discoveredAt ? formatDate(d.discoveredAt) : 'Sin fecha'}</dd>
              </div>
              <div>
                <dt>Spoilers</dt>
                <dd>{SPOILER_META[entry.spoiler].label}</dd>
              </div>
            </dl>
            <div className="stack">
              <p className="t-label">Qué significa la etiqueta</p>
              <p className="t-small t-muted">{VERIFICATION_META[entry.verification].description}</p>
              <Link href="/metodologia" className="t-meta link">
                Nuestra metodología
              </Link>
            </div>
            <MarkButton entryId={entry.id} kind="favorite" size="sm" />
            {related.length > 0 && (
              <div className="stack" style={{ ['--stack' as string]: '0.6rem' }}>
                <p className="t-label">Otros expedientes</p>
                {related.map((r) => (
                  <Link key={r.id} href={entryHref('secret', r.slug)} className="link" style={{ display: 'block', fontWeight: 600 }}>
                    {r.title}
                  </Link>
                ))}
              </div>
            )}
          </aside>
        </div>
      </article>
    </>
  );
}
