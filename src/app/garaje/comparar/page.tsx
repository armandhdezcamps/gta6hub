import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { getEntriesBySlugs, listEntries } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';
import { entryHref } from '@/lib/taxonomy';
import type { Entry, VehicleData } from '@/lib/types';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { hasMeasuredStats, STAT_KEYS, STAT_LABELS, type StatKey } from '@/components/editorial/StatBars';
import { CompareTray } from '@/components/garage/CompareTray';
import { CompareToggle } from '@/components/garage/CompareToggle';
import { EmptyState } from '@/components/ui/EmptyState';
import { VerificationBadge } from '@/components/ui/Badges';
import styles from '../garaje.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Comparador de vehículos de GTA 6',
  description:
    'Compara hasta tres vehículos de GTA VI: fabricante, tipo, edición y fuente oficial. El rendimiento solo se compara cuando hay mediciones en la misma escala.',
  path: '/garaje/comparar',
  kicker: 'Comparador',
});

type V = Entry<VehicleData>;

/**
 * Una estadística solo es comparable si todos los vehículos elegidos la tienen medida y en la
 * misma escala declarada. Si no, la fila muestra «Pendiente» y no se marca ningún «mejor».
 */
function comparable(vehicles: V[], k: StatKey): boolean {
  if (!vehicles.every((v) => typeof v.data.stats?.[k] === 'number')) return false;
  const scales = new Set(vehicles.map((v) => v.data.statsScale ?? ''));
  return scales.size === 1;
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).v;
  const slugs = (typeof raw === 'string' ? raw.split(',') : [])
    .map((s) => s.trim())
    .filter((s) => /^[a-z0-9-]+$/.test(s))
    .slice(0, 3);
  const vehicles = getEntriesBySlugs<VehicleData>('vehicle', slugs);
  const all = listEntries<VehicleData>({ type: 'vehicle', order: 'title' });
  const anyComparable = vehicles.length >= 2 && STAT_KEYS.some((k) => comparable(vehicles, k));
  const measuredCount = all.filter((v) => hasMeasuredStats(v.data.stats)).length;

  return (
    <div className="surface-paper">
      <SectionMasthead
        crumbs={[
          { name: 'Garaje', path: '/garaje' },
          { name: 'Comparador', path: '/garaje/comparar' },
        ]}
        kicker="Garaje · Comparador"
        title="Frente a frente"
        lede="Elige hasta tres vehículos con el botón «Comparar». El enlace de esta página guarda la comparación y se puede compartir. El rendimiento solo se compara cuando los datos son comparables: medidos y en la misma escala."
      />
      <div className={`wrap ${styles.compare}`}>
        {vehicles.length < 2 ? (
          <>
            <EmptyState title="Selecciona al menos dos vehículos" action={{ href: '/garaje', label: 'Ir al catálogo' }}>
              <p>Añádelos desde el catálogo o directamente desde esta lista.</p>
            </EmptyState>
            <ul role="list" className={styles.picker}>
              {all.map((v) => (
                <li key={v.id} className={styles.pickerItem}>
                  <span>{v.title}</span>
                  <CompareToggle slug={v.slug} compact />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            {!anyComparable && (
              <div className="notice">
                <span>
                  <strong>Rendimiento no comparable todavía.</strong> {measuredCount === 0 ? 'Ningún vehículo del garaje' : 'Al menos uno de estos vehículos no'}{' '}
                  tiene estadísticas medidas en partida. Mostramos solo los datos de identificación documentados.
                </span>
              </div>
            )}
            <div className={styles.scroller}>
              <table className={styles.compareTable} style={{ '--n': vehicles.length } as CSSProperties}>
                <caption className="sr-only">Comparativa de {vehicles.map((v) => v.title).join(', ')}</caption>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">Característica</span>
                    </th>
                    {vehicles.map((v) => (
                      <th key={v.id} scope="col">
                        <div className={styles.colHead}>
                          <span className="t-meta">{v.data.manufacturer ?? v.category?.name}</span>
                          <Link href={entryHref('vehicle', v.slug)}>{v.title}</Link>
                          <VerificationBadge value={v.verification} />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ['Categoría', (v) => v.category?.name ?? '—'],
                      ['Fabricante', (v) => v.data.manufacturer ?? 'Por confirmar'],
                      ['Edición', (v) => v.data.edition ?? 'Juego base o sin confirmar'],
                      ['Cómo conseguirlo', (v) => v.data.obtain ?? 'Pendiente de verificar'],
                      ['Pie de foto oficial', (v) => v.data.officialCaption ?? '—'],
                    ] as [string, (v: V) => string][]
                  ).map(([label, fn]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {vehicles.map((v) => (
                        <td key={v.id}>{fn(v)}</td>
                      ))}
                    </tr>
                  ))}
                  {STAT_KEYS.map((k) => {
                    const ok = comparable(vehicles, k);
                    const top = ok ? Math.max(...vehicles.map((v) => v.data.stats?.[k] ?? 0)) : null;
                    return (
                      <tr key={k}>
                        <th scope="row">{STAT_LABELS[k]}</th>
                        {vehicles.map((v) => {
                          const val = v.data.stats?.[k];
                          if (!ok || typeof val !== 'number') {
                            return (
                              <td key={v.id} className={styles.pendingCell}>
                                {typeof val === 'number' ? `${val.toFixed(1)} · otra escala` : 'Pendiente'}
                              </td>
                            );
                          }
                          return (
                            <td key={v.id} className={val === top ? styles.best : undefined}>
                              <div className={styles.bar}>
                                <span className={styles.barTrack}>
                                  <span style={{ width: `${val * 10}%` }} />
                                </span>
                                <span className={styles.barValue}>
                                  {val.toFixed(1)}
                                  {val === top && <span className="sr-only"> (mejor)</span>}
                                </span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
      <CompareTray names={Object.fromEntries(all.map((v) => [v.slug, v.title]))} />
    </div>
  );
}
