import Link from 'next/link';
import type { Metadata } from 'next';
import { getEntriesBySlugs, getEntry, listEntries, searchEntries } from '@/lib/content';
import { loadEntry } from '@/lib/page-data';
import { renderMarkdown } from '@/lib/markdown';
import { absoluteUrl, entryMetadata } from '@/lib/seo';
import { formatDate } from '@/lib/format';
import { getAsset, isDisplayable } from '@/lib/assets';
import { entryHref, TYPE_LABELS } from '@/lib/taxonomy';
import type { CharacterData, LocationData } from '@/lib/types';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Photo } from '@/components/media/Photo';
import { Sources } from '@/components/editorial/Sources';
import { PreviewBanner } from '@/components/editorial/PreviewBanner';
import { VerificationBadge } from '@/components/ui/Badges';
import { JsonLd } from '@/components/ui/JsonLd';
import { MarkButton } from '@/components/ui/MarkButton';
import styles from '../personajes.module.css';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getEntry('character', (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

const GALLERY_MAX = 12;

export default async function CharacterPage({ params }: Props) {
  const { slug } = await params;
  const { entry, preview } = await loadEntry<CharacterData>('character', slug);
  const d = entry.data;
  const { html } = renderMarkdown(entry.body);
  const relations = d.relations ?? [];
  const relatedChars = getEntriesBySlugs<CharacterData>('character', relations.map((r) => r.slug));
  const mentions = searchEntries(entry.title, 12)
    .filter((h) => h.type !== 'character' && h.type !== 'location')
    .slice(0, 5);
  const places = listEntries<LocationData>({ type: 'location', order: 'title', limit: 2000 }).filter(
    (l) => Array.isArray(l.data.characters) && l.data.characters.includes(entry.slug),
  );
  const path = entryHref('character', entry.slug);
  const portraitId = d.portrait ?? entry.imageAsset;
  const gallery = (d.gallery ?? []).filter((id) => id !== portraitId && isDisplayable(getAsset(id)));

  return (
    <>
      {preview && <PreviewBanner id={entry.id} status={entry.status} />}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          url: absoluteUrl(path),
          inLanguage: 'es',
          dateModified: entry.updatedAt,
          mainEntity: {
            '@type': 'Thing',
            name: entry.title,
            description: entry.excerpt,
            subjectOf: { '@type': 'VideoGame', name: 'Grand Theft Auto VI' },
          },
        }}
      />
      <div className="wrap" style={{ paddingTop: 'var(--s-6)' }}>
        <Breadcrumbs items={[{ name: 'Personajes', path: '/personajes' }, { name: entry.title, path }]} />
      </div>
      <article className={`wrap ${styles.profile}`}>
        <div className={styles.portrait}>
          <Photo
            id={portraitId}
            alt={`${entry.title}, imagen oficial de GTA VI`}
            ratio="4 / 5"
            position={d.portraitFocus ?? '50% 28%'}
            priority
            credit="below"
            sizes="(min-width: 960px) 40vw, 100vw"
            fallback="panel"
          />
          <div className="cluster">
            <MarkButton entryId={entry.id} kind="favorite" size="sm" />
          </div>
        </div>

        <div className={styles.sheet}>
          <header className={styles.identity}>
            <div className="cluster" style={{ ['--cluster' as string]: '1rem' }}>
              <p className="t-kicker">{d.role === 'protagonista' ? 'Protagonista' : 'Personaje secundario'}</p>
              <VerificationBadge value={entry.verification} long />
            </div>
            <h1 className="t-display">{entry.title}</h1>
            <p className="t-standfirst">{entry.excerpt}</p>
            <dl className="cluster" style={{ ['--cluster' as string]: '2rem' }}>
              {d.fullName && d.fullName !== entry.title && (
                <div>
                  <dt className="t-meta">Integrantes</dt>
                  <dd>{d.fullName}</dd>
                </div>
              )}
              {d.affiliation && (
                <div>
                  <dt className="t-meta">Entorno</dt>
                  <dd>{d.affiliation}</dd>
                </div>
              )}
              {d.revealed && (
                <div>
                  <dt className="t-meta">Presentación</dt>
                  <dd>{d.revealed}</dd>
                </div>
              )}
            </dl>
          </header>

          {d.facts && d.facts.length > 0 && (
            <section className={styles.block} aria-labelledby="confirmado">
              <h2 id="confirmado" className="t-h3">
                Información confirmada
              </h2>
              <ul role="list" className={styles.facts}>
                {d.facts.map((f, i) => (
                  <li key={i}>
                    <span>{f.text}</span>
                    {f.source && <span className={styles.factSource}>{f.source}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.block} aria-labelledby="historia">
            <h2 id="historia" className="t-h3">
              Biografía
            </h2>
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          </section>

          {relatedChars.length > 0 && (
            <section className={styles.block} aria-labelledby="relaciones">
              <h2 id="relaciones" className="t-h3">
                Relaciones documentadas
              </h2>
              <ul role="list" className={styles.relations}>
                {relatedChars.map((c) => {
                  const rel = relations.find((r) => r.slug === c.slug);
                  return (
                    <li key={c.id}>
                      <Link href={entryHref('character', c.slug)} className={styles.relation}>
                        <Photo
                          id={c.data.portrait ?? c.imageAsset}
                          alt=""
                          ratio="1 / 1"
                          position={c.data.portraitFocus ?? '50% 22%'}
                          sizes="64px"
                          credit="none"
                        />
                        <span>
                          <span style={{ fontWeight: 600 }}>{c.title}</span>
                          <span className="t-small t-muted">{rel?.label}</span>
                          <span className={styles.factSource}>{rel?.source ?? 'Sin fuente: pendiente'}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {d.appearances && d.appearances.length > 0 && (
            <section className={styles.block} aria-labelledby="apariciones">
              <h2 id="apariciones" className="t-h3">
                Apariciones en material oficial
              </h2>
              <ol role="list" className={styles.timeline}>
                {d.appearances.map((a, i) => (
                  <li key={i}>
                    <span style={{ fontWeight: 600 }}>{a.label}</span>
                    {a.date && <span className="t-meta">{formatDate(a.date)}</span>}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {places.length > 0 && (
            <section className={styles.block} aria-labelledby="lugares">
              <h2 id="lugares" className="t-h3">
                Sus lugares en el mapa
              </h2>
              <ul role="list">
                {places.map((l) => (
                  <li key={l.id} style={{ borderBottom: 'var(--border)', padding: '0.75rem 0' }}>
                    <Link href={entryHref('location', l.slug)} className="link" style={{ fontWeight: 600 }}>
                      {l.title}
                    </Link>
                    <span className="t-meta" style={{ marginLeft: 12 }}>
                      {typeof l.data.x === 'number' ? (l.data.subcategory ?? l.category?.name) : 'Sin posición publicada'}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {mentions.length > 0 && (
            <section className={styles.block} aria-labelledby="menciones">
              <h2 id="menciones" className="t-h3">
                Aparece en
              </h2>
              <ul role="list">
                {mentions.map((m) => (
                  <li key={m.id} style={{ borderBottom: 'var(--border)', padding: '0.75rem 0' }}>
                    <Link href={entryHref(m.type, m.slug)} className="link" style={{ fontWeight: 600 }}>
                      {m.title}
                    </Link>
                    <span className="t-meta" style={{ marginLeft: 12 }}>
                      {TYPE_LABELS[m.type].singular}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Sources sources={entry.sources} updatedAt={entry.updatedAt} verification={entry.verification} />
        </div>
      </article>

      {gallery.length > 0 && (
        <section className="wrap section" aria-labelledby="galeria" style={{ paddingTop: 0 }}>
          <h2 id="galeria" className={`t-h3 ${styles.indexHead}`}>
            Galería oficial · {gallery.length} {gallery.length === 1 ? 'imagen' : 'imágenes'}
          </h2>
          <ul role="list" className={styles.gallery}>
            {gallery.slice(0, GALLERY_MAX).map((id, i) => (
              <li key={id}>
                <Photo id={id} alt={`${entry.title}, captura oficial ${i + 1}`} ratio="16 / 9" sizes="(min-width: 960px) 30vw, 50vw" credit="none" />
              </li>
            ))}
          </ul>
          <p className="t-meta" style={{ marginTop: 'var(--s-4)' }}>
            Imágenes: Rockstar Games ·{' '}
            <a href="https://www.rockstargames.com/VI/media" target="_blank" rel="noopener noreferrer" className="link">
              {gallery.length > GALLERY_MAX ? `${gallery.length - GALLERY_MAX} más en la galería oficial` : 'Galería oficial'}
            </a>
          </p>
        </section>
      )}
    </>
  );
}
