import Link from 'next/link';
import { getCategories, listEntries } from '@/lib/content';
import { entryHref, EVIDENCE_META, evidenceOf, PRECISION_META } from '@/lib/taxonomy';
import { REGIONS } from '@/lib/leonida';
import { renderMarkdown } from '@/lib/markdown';
import { getAsset, isDisplayable, largestUrl, officialMediaEnabled, srcSet } from '@/lib/assets';
import { EVIDENCE_LEVELS, type Entry, type LocationData } from '@/lib/types';
import { InteractiveMap, type MapLocation } from '@/components/map/InteractiveMap';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { EvidenceBadge } from '@/components/ui/Badges';
import { Icon } from '@/components/ui/Icon';
import styles from './mapa.module.css';

function toMapLocation(
  e: Entry<LocationData>,
  titles: Map<string, string>,
  characters: Map<string, string>,
): MapLocation {
  const asset = getAsset(e.imageAsset);
  const d = e.data;
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : []);
  return {
    id: e.id,
    slug: e.slug,
    title: e.title,
    excerpt: e.excerpt,
    category: e.category?.slug ?? 'otros',
    categoryName: e.category?.name ?? 'Lugar',
    subcategory: typeof d.subcategory === 'string' ? d.subcategory : null,
    x: typeof d.x === 'number' ? d.x : null,
    y: typeof d.y === 'number' ? d.y : null,
    precision: d.precision ?? 'unknown',
    grid: d.grid ?? null,
    note: d.note ?? null,
    evidence: evidenceOf(e.verification, d),
    region: d.region && titles.has(d.region) ? { slug: d.region, name: titles.get(d.region)! } : null,
    anchor: d.anchor && titles.has(d.anchor) ? { slug: d.anchor, title: titles.get(d.anchor)! } : null,
    reference: typeof d.reference === 'string' ? d.reference : null,
    sources: e.sources.map((s) => ({ label: s.label, url: s.url ?? null, evidence: s.evidence ?? null })),
    related: strings(d.related).filter((s) => titles.has(s)),
    characters: strings(d.characters)
      .filter((s) => characters.has(s))
      .map((s) => ({ slug: s, name: characters.get(s)! })),
    points: Array.isArray(d.points)
      ? d.points.filter((p) => typeof p?.x === 'number' && typeof p?.y === 'number').map((p) => ({ x: p.x, y: p.y, label: String(p.label ?? '') }))
      : [],
    reviewedAt: typeof d.reviewedAt === 'string' ? d.reviewedAt : null,
    updatedAt: e.updatedAt,
    image: isDisplayable(asset) ? { src: largestUrl(asset, 960), srcSet: srcSet(asset), credit: asset.credit } : null,
  };
}

export function MapPage({ initialSlug, focus }: { initialSlug?: string; focus?: Entry<LocationData> }) {
  const locations = listEntries<LocationData>({ type: 'location', order: 'title', limit: 2000 });
  const titles = new Map(locations.map((l) => [l.slug, l.title]));
  const characters = new Map(listEntries({ type: 'character', limit: 200 }).map((c) => [c.slug, c.title]));
  const mapLocations = locations.map((l) => toMapLocation(l, titles, characters));
  const categories = getCategories('location').map((c) => ({ slug: c.slug, name: c.name }));
  const counts = new Map<string, number>();
  for (const l of mapLocations) counts.set(l.category, (counts.get(l.category) ?? 0) + 1);
  const pendingCats = getCategories('location').filter((c) => !counts.get(c.slug));
  const regions = locations.filter((l) => REGIONS.some((r) => r.slug === l.slug));
  const positioned = mapLocations.filter((l) => l.x !== null);
  const byPrecision = (p: string) => mapLocations.filter((l) => l.precision === p).length;
  const byEvidence = EVIDENCE_LEVELS.map((v) => ({ v, n: mapLocations.filter((l) => l.evidence === v).length }));
  const focusLoc = focus ? mapLocations.find((l) => l.slug === focus.slug) : undefined;
  const focusHtml = focus?.body ? renderMarkdown(focus.body).html : null;

  return (
    <>
      <h1 className="sr-only">{focus ? `${focus.title} en el mapa de GTA 6` : 'Mapa interactivo de GTA 6: Leónida'}</h1>
      <InteractiveMap locations={mapLocations} categories={categories} initialSlug={initialSlug} tilesEnabled={officialMediaEnabled()} />

      <section className={`wrap ${styles.below}`} aria-labelledby="sobre-mapa">
        <Breadcrumbs
          items={[{ name: 'Mapa', path: '/mapa' }, ...(focus ? [{ name: focus.title, path: entryHref('location', focus.slug) }] : [])]}
        />

        {focus && focusLoc ? (
          <div className={styles.focus}>
            <div className={styles.focusMain}>
              <p className={styles.eyebrow}>
                {focusLoc.categoryName}
                {focusLoc.subcategory && focusLoc.subcategory !== focusLoc.categoryName ? ` · ${focusLoc.subcategory}` : ''}
              </p>
              <h2 id="sobre-mapa" className={styles.title}>
                {focus.title}
              </h2>
              <p className="t-lead">{focus.excerpt}</p>
              {focusHtml && <div className="prose" dangerouslySetInnerHTML={{ __html: focusHtml }} />}
            </div>
            <aside className={styles.focusFacts} aria-label="Datos del lugar">
              <EvidenceBadge value={focusLoc.evidence} long />
              <dl className={styles.facts}>
                <div>
                  <dt>Precisión</dt>
                  <dd>{PRECISION_META[focusLoc.precision].label}</dd>
                </div>
                {focusLoc.grid && focusLoc.precision !== 'unknown' && (
                  <div>
                    <dt>Cuadrícula</dt>
                    <dd className="t-num">{focusLoc.grid}</dd>
                  </div>
                )}
                {focusLoc.region && (
                  <div>
                    <dt>Región</dt>
                    <dd>
                      <Link href={entryHref('location', focusLoc.region.slug)} className="link">
                        {focusLoc.region.name}
                      </Link>
                    </dd>
                  </div>
                )}
                {focusLoc.anchor && (
                  <div>
                    <dt>Zona</dt>
                    <dd>
                      <Link href={entryHref('location', focusLoc.anchor.slug)} className="link">
                        {focusLoc.anchor.title}
                      </Link>
                    </dd>
                  </div>
                )}
                {focusLoc.reference && (
                  <div>
                    <dt>Referencia</dt>
                    <dd>{focusLoc.reference}</dd>
                  </div>
                )}
              </dl>
              {focus.sources.length > 0 && (
                <div className={styles.sources}>
                  <p className={styles.factsHead}>Fuentes</p>
                  <ul role="list">
                    {focus.sources.map((s, i) => (
                      <li key={i}>
                        {s.url ? (
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">
                            {s.label}
                          </a>
                        ) : (
                          s.label
                        )}
                        {s.evidence && <span className={styles.sourceEvidence}>{s.evidence}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        ) : (
          <div className={styles.intro}>
            <h2 id="sobre-mapa" className={styles.title}>
              El mapa oficial de Leónida, lugar a lugar
            </h2>
            <p className="t-lead">
              La base es el mapa del estado que Rockstar publicó en la galería oficial de GTA VI, a máxima resolución. Encima, {mapLocations.length}{' '}
              lugares documentados: {positioned.length} con posición y {mapLocations.length - positioned.length} que Rockstar nombra sin decir dónde
              están.
            </p>
          </div>
        )}

        <div className={styles.method}>
          <div className={styles.methodBlock}>
            <h3 className={styles.methodTitle}>De dónde sale cada punto</h3>
            <p>
              Los rótulos y escudos de carretera se leyeron uno a uno sobre el póster oficial (5.775 × 7.900 px). Los negocios, garajes y lugares de los
              personajes salen de la web oficial del juego. Cuando Rockstar nombra el barrio pero no la dirección, el marcador usa la posición del rótulo
              de ese barrio y lo indica. Si no nombra ninguno, el lugar queda en la lista, sin marcador.
            </p>
          </div>
          <div className={styles.methodBlock}>
            <h3 className={styles.methodTitle}>Precisión</h3>
            <ul role="list" className={styles.statList}>
              <li>
                <span className="t-num">{byPrecision('approximate')}</span> {PRECISION_META.approximate.label.toLowerCase()}: posición del rótulo
              </li>
              <li>
                <span className="t-num">{byPrecision('area')}</span> de zona: la fuente nombra el área
              </li>
              <li>
                <span className="t-num">{byPrecision('unknown')}</span> sin posición publicada
              </li>
              <li>
                <span className="t-num">{byPrecision('exact')}</span> exactas: aún no hay coordenadas medidas en el juego
              </li>
            </ul>
          </div>
          <div className={styles.methodBlock}>
            <h3 className={styles.methodTitle}>Nivel de evidencia</h3>
            <ul role="list" className={styles.statList}>
              {byEvidence.map(({ v, n }) => (
                <li key={v}>
                  <span className="t-num">{n}</span> {EVIDENCE_META[v].label.toLowerCase()}
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.methodBlock}>
            <h3 className={styles.methodTitle}>Todavía sin datos</h3>
            <p>
              {pendingCats.length > 0
                ? `${pendingCats.map((c) => c.name).join(', ')}: los añadiremos cuando haya una fuente oficial o una comprobación en partida. No rellenamos categorías con suposiciones.`
                : 'Todas las categorías tienen al menos un lugar documentado.'}
            </p>
          </div>
        </div>

        {!focus && (
          <ol role="list" className={styles.regionList} aria-label="Regiones de Leónida">
            {REGIONS.map((shape) => {
              const r = regions.find((x) => x.slug === shape.slug);
              if (!r) return null;
              return (
                <li key={r.id}>
                  <Link href={entryHref('location', r.slug)} className={styles.regionItem}>
                    <span className={styles.regionName}>{r.title}</span>
                    <span className={styles.regionText}>{r.excerpt}</span>
                    <Icon name="arrowUpRight" size={16} />
                  </Link>
                </li>
              );
            })}
          </ol>
        )}

        <div className={styles.links}>
          <Link href="/guias/regiones-de-leonida-guia-de-exploracion" className="link-arrow">
            Guía de las regiones <Icon name="arrowRight" size={14} />
          </Link>
          <Link href="/herramientas" className="link-arrow">
            Tu progreso <Icon name="arrowRight" size={14} />
          </Link>
          <Link href="/metodologia" className="link-arrow">
            Cómo verificamos <Icon name="arrowRight" size={14} />
          </Link>
          <a href="https://www.rockstargames.com/VI/media" target="_blank" rel="noopener noreferrer" className="link-arrow">
            Póster oficial en la web de Rockstar <Icon name="external" size={14} />
          </a>
        </div>
      </section>
    </>
  );
}
