import Link from 'next/link';
import { getCategories, listEntries } from '@/lib/content';
import { entryHref, PRECISION_META } from '@/lib/taxonomy';
import { REGIONS } from '@/lib/leonida';
import { getAsset, isDisplayable, largestUrl, officialMediaEnabled, srcSet } from '@/lib/assets';
import type { Entry, LocationData } from '@/lib/types';
import { InteractiveMap, type MapLocation } from '@/components/map/InteractiveMap';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Icon } from '@/components/ui/Icon';
import styles from './mapa.module.css';

function toMapLocation(e: Entry<LocationData>): MapLocation {
  const asset = getAsset(e.imageAsset);
  const src = e.sources[0];
  return {
    id: e.id,
    slug: e.slug,
    title: e.title,
    excerpt: e.excerpt,
    category: e.category?.slug ?? 'otros',
    categoryName: e.category?.name ?? 'Lugar',
    x: typeof e.data.x === 'number' ? e.data.x : null,
    y: typeof e.data.y === 'number' ? e.data.y : null,
    precision: e.data.precision ?? 'unknown',
    grid: e.data.grid ?? null,
    note: e.data.note ?? null,
    verification: e.verification,
    updatedAt: e.updatedAt,
    sourceLabel: src?.label ?? null,
    sourceUrl: src?.url ?? null,
    image: isDisplayable(asset) ? { src: largestUrl(asset, 960), srcSet: srcSet(asset), credit: asset.credit } : null,
  };
}

export function MapPage({ initialSlug, focus }: { initialSlug?: string; focus?: Entry<LocationData> }) {
  const locations = listEntries<LocationData>({ type: 'location', order: 'title', limit: 1000 });
  const categories = getCategories('location').map((c) => ({ slug: c.slug, name: c.name, count: c.count }));
  const regions = locations.filter((l) => REGIONS.some((r) => r.slug === l.slug));
  const pendingCats = categories.filter((c) => c.count === 0);

  return (
    <>
      <h1 className="sr-only">{focus ? `${focus.title} en el mapa de GTA 6` : 'Mapa interactivo de GTA 6: Leónida'}</h1>
      <InteractiveMap
        locations={locations.map(toMapLocation)}
        categories={categories}
        initialSlug={initialSlug}
        tilesEnabled={officialMediaEnabled()}
      />

      <section className={`wrap ${styles.below}`} aria-labelledby="sobre-mapa">
        <Breadcrumbs
          items={[{ name: 'Mapa', path: '/mapa' }, ...(focus ? [{ name: focus.title, path: entryHref('location', focus.slug) }] : [])]}
        />
        <div className={styles.belowGrid}>
          <div className={styles.about}>
            <p className="t-label">Sobre este mapa</p>
            <h2 id="sobre-mapa" className="t-h1">
              {focus ? focus.title : 'El mapa oficial de Leónida, navegable'}
            </h2>
            {focus ? (
              <p className="t-lead">{focus.excerpt}</p>
            ) : (
              <p className="t-lead">
                La base es el mapa del estado que Rockstar publicó en la galería oficial de GTA VI, a máxima resolución. Cada marcador es un lugar
                rotulado en ese mapa, con su cuadrícula oficial.
              </p>
            )}
            <dl className={styles.method}>
              <div>
                <dt>Cartografía</dt>
                <dd>Póster oficial «Leonida Map» (Rockstar Games), 5.775 × 7.900 px, convertido en teselas.</dd>
              </div>
              <div>
                <dt>Marcadores</dt>
                <dd>
                  {locations.length} lugares rotulados. {PRECISION_META.approximate.description}
                </dd>
              </div>
              <div>
                <dt>Cuadrícula</dt>
                <dd>La del propio póster: columnas 1–9 y filas A–M. Úsala en el buscador (p. ej. «G7»).</dd>
              </div>
              <div>
                <dt>Pendiente</dt>
                <dd>
                  {pendingCats.length > 0
                    ? `${pendingCats.map((c) => c.name.toLowerCase()).join(', ')}: solo se añadirán con ubicaciones verificadas en el juego.`
                    : 'Nada pendiente.'}
                </dd>
              </div>
            </dl>
          </div>
          <ol role="list" className={styles.regionList} aria-label="Regiones de Leónida">
            {REGIONS.map((shape) => {
              const r = regions.find((x) => x.slug === shape.slug);
              if (!r) return null;
              return (
                <li key={r.id}>
                  <Link href={entryHref('location', r.slug)} className={styles.regionItem}>
                    <span className={styles.regionCode}>{r.data.grid ?? '—'}</span>
                    <span>
                      <span className={styles.regionName}>{r.title}</span>
                      <span className="t-small t-muted">{r.excerpt}</span>
                    </span>
                    <Icon name="arrowUpRight" size={16} />
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
        <div className={styles.links}>
          <Link href="/guias/regiones-de-leonida-guia-de-exploracion" className="link-arrow">
            Guía de las regiones <Icon name="arrowRight" size={14} />
          </Link>
          <Link href="/herramientas" className="link-arrow">
            Tu progreso <Icon name="arrowRight" size={14} />
          </Link>
          <a href="https://www.rockstargames.com/VI/media" target="_blank" rel="noopener noreferrer" className="link-arrow">
            Descargar el póster oficial <Icon name="external" size={14} />
          </a>
        </div>
      </section>
    </>
  );
}
