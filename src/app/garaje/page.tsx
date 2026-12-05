import Link from 'next/link';
import type { Metadata } from 'next';
import { getCategories, listEntries } from '@/lib/content';
import { collectionJsonLd, pageMetadata } from '@/lib/seo';
import { entryHref } from '@/lib/taxonomy';
import type { Entry, VehicleData } from '@/lib/types';
import { Cover } from '@/components/editorial/Cover';
import { FilterBar } from '@/components/editorial/FilterBar';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { hasMeasuredStats, STAT_LABELS, type StatKey } from '@/components/editorial/StatBars';
import { CompareToggle } from '@/components/garage/CompareToggle';
import { CompareTray } from '@/components/garage/CompareTray';
import { VerificationBadge } from '@/components/ui/Badges';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { JsonLd } from '@/components/ui/JsonLd';
import { MarkButton } from '@/components/ui/MarkButton';
import styles from './garaje.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Coches de GTA 6: garaje de vehículos oficiales',
  description:
    'Los vehículos de GTA VI nombrados oficialmente por Rockstar: coches, motos y embarcaciones, con fabricante, edición y fuente. Sin estadísticas inventadas.',
  path: '/garaje',
  kicker: 'Garaje',
});

type SP = Promise<Record<string, string | string[] | undefined>>;

const SORTS: Record<string, { label: string; key?: StatKey }> = {
  nombre: { label: 'Nombre' },
  fabricante: { label: 'Fabricante' },
  velocidad: { label: STAT_LABELS.speed, key: 'speed' },
  aceleracion: { label: STAT_LABELS.acceleration, key: 'acceleration' },
};

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Galería oficial de la que procede el nombre (extraída de la fuente, nunca inventada). */
function galleryOf(v: Entry<VehicleData>): string | null {
  const label = v.sources[0]?.label ?? '';
  const i = label.indexOf('—');
  return i >= 0 ? label.slice(i + 1).trim() : null;
}

export default async function GarajePage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const cat = typeof sp.categoria === 'string' ? sp.categoria : undefined;
  const maker = typeof sp.fabricante === 'string' ? sp.fabricante : undefined;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 60) : '';
  const cats = getCategories('vehicle');
  const all = listEntries<VehicleData>({ type: 'vehicle', order: 'title' });
  const measured = all.filter((v) => hasMeasuredStats(v.data.stats));
  // Ordenar por una estadística solo tiene sentido si hay datos medidos.
  const sorts = Object.fromEntries(Object.entries(SORTS).filter(([, s]) => !s.key || measured.length > 1));
  const sort = typeof sp.orden === 'string' && sorts[sp.orden] ? sp.orden : 'nombre';
  const makers = [...new Set(all.map((v) => v.data.manufacturer).filter((m): m is string => !!m))].sort();

  let items = all.filter(
    (v) =>
      (!cat || v.category?.slug === cat) &&
      (!maker || v.data.manufacturer === maker) &&
      (!q || norm(`${v.title} ${v.data.manufacturer ?? ''} ${v.category?.name ?? ''} ${v.data.edition ?? ''}`).includes(norm(q))),
  );
  const sortKey = SORTS[sort].key;
  if (sort === 'fabricante') items = [...items].sort((a, b) => (a.data.manufacturer ?? 'zzz').localeCompare(b.data.manufacturer ?? 'zzz', 'es'));
  if (sortKey) items = [...items].sort((a, b) => (b.data.stats?.[sortKey] ?? -1) - (a.data.stats?.[sortKey] ?? -1));

  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { categoria: cat, fabricante: maker, q: q || undefined, orden: sort !== 'nombre' ? sort : undefined, ...patch };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `/garaje?${s}` : '/garaje';
  };

  return (
    <>
      <JsonLd data={collectionJsonLd('Garaje de GTA VI', '/garaje', items)} />
      <div className="surface-paper">
        <SectionMasthead
          crumbs={[{ name: 'Garaje', path: '/garaje' }]}
          kicker="Catálogo de vehículos"
          title="El garaje"
          lede="Solo vehículos con nombre oficial: cada ficha cita el pie de foto o el anuncio de Rockstar que lo identifica. El rendimiento se publicará cuando lo midamos en partida, con el mismo protocolo para todos."
          aside={
            <dl className={styles.ledger}>
              <div>
                <dt>Vehículos documentados</dt>
                <dd className="t-num">{all.length}</dd>
              </div>
              <div>
                <dt>Con estadísticas medidas</dt>
                <dd className="t-num">{measured.length}</dd>
              </div>
            </dl>
          }
        >
          <div className={styles.toolbar}>
            <FilterBar
              label="Categoría"
              items={[
                { href: qs({ categoria: undefined }), label: 'Todos', count: all.length, active: !cat },
                ...cats.map((c) => ({ href: qs({ categoria: c.slug }), label: c.name, count: c.count, active: cat === c.slug })),
              ]}
            />
            <form action="/garaje" method="get" className={styles.searchForm} role="search">
              {cat && <input type="hidden" name="categoria" value={cat} />}
              <label className={styles.search}>
                <Icon name="search" size={16} />
                <span className="sr-only">Buscar vehículo</span>
                <input type="search" name="q" defaultValue={q} placeholder="Modelo, fabricante o edición" />
              </label>
              <label className={styles.sortLabel}>
                <span className="sr-only">Fabricante</span>
                <select name="fabricante" defaultValue={maker ?? ''} className="select">
                  <option value="">Todos los fabricantes</option>
                  {makers.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.sortLabel}>
                <span className="sr-only">Ordenar por</span>
                <select name="orden" defaultValue={sort} className="select">
                  {Object.entries(sorts).map(([k, v]) => (
                    <option key={k} value={k}>
                      Ordenar: {v.label}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="btn btn--sm">
                Aplicar
              </button>
            </form>
          </div>
        </SectionMasthead>

        <div className={`wrap ${styles.catalog}`}>
          {items.length === 0 ? (
            <EmptyState title="Ningún vehículo coincide" action={{ href: '/garaje', label: 'Quitar filtros' }}>
              <p>Prueba con otra categoría, otro fabricante o con otro término de búsqueda.</p>
            </EmptyState>
          ) : (
            <ol role="list" className={styles.grid}>
              {items.map((v) => {
                const gallery = galleryOf(v);
                const cover = <Cover entry={v} ratio="16 / 10" sizes="(min-width: 1080px) 30vw, (min-width: 640px) 45vw, 100vw" />;
                return (
                  <li key={v.id} className={styles.item}>
                    <Link href={entryHref('vehicle', v.slug)} className={styles.itemLink}>
                      {v.cover || v.imageAsset ? (
                        cover
                      ) : (
                        <span className={styles.plate} aria-hidden="true">
                          <span className={styles.plateMaker}>{v.data.manufacturer ?? v.category?.name}</span>
                          <span className={styles.plateNote}>
                            Imagen pendiente{gallery ? ` · Foto oficial en «${gallery}»` : ''}
                          </span>
                        </span>
                      )}
                      <span className={styles.itemHead}>
                        <span>
                          <span className="t-meta">
                            {v.category?.name}
                            {v.data.edition ? ` · ${v.data.edition}` : ''}
                          </span>
                          <span className={styles.itemName}>{v.title}</span>
                        </span>
                        <VerificationBadge value={v.verification} />
                      </span>
                      {v.data.officialCaption && <span className={styles.caption}>Pie oficial: «{v.data.officialCaption}»</span>}
                      <span className={styles.statsState}>
                        {hasMeasuredStats(v.data.stats) ? 'Estadísticas medidas en partida' : 'Estadísticas pendientes de medición'}
                      </span>
                    </Link>
                    <div className={styles.itemActions}>
                      <CompareToggle slug={v.slug} />
                      <MarkButton entryId={v.id} kind="favorite" size="sm" iconOnly />
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
        <CompareTray names={Object.fromEntries(all.map((v) => [v.slug, v.title]))} />
      </div>
    </>
  );
}
