'use client';

import Link from 'next/link';
import { useMarks } from '@/components/providers/MarksProvider';
import { MarkButton } from '@/components/ui/MarkButton';
import styles from './Tools.module.css';

interface Ref {
  id: number;
  slug: string;
  title: string;
  href: string;
}

/** Contadores reales calculados a partir de las marcas del jugador. */
export function ProgressOverview({
  regions,
  places,
  collectibles,
  missions,
}: {
  regions: Ref[];
  places: Ref[];
  collectibles: Ref[];
  missions: Ref[];
}) {
  const { count, ready } = useMarks();
  const rows = [
    { label: 'Regiones visitadas', n: count('visited', regions.map((r) => r.id)), total: regions.length, tone: 'paper' },
    { label: 'Lugares visitados', n: count('visited', places.map((r) => r.id)), total: places.length, tone: 'cyan' },
    { label: 'Coleccionables', n: count('collected', collectibles.map((r) => r.id)), total: collectibles.length, tone: 'coral' },
    { label: 'Misiones completadas', n: count('completed', missions.map((r) => r.id)), total: missions.length, tone: 'magenta' },
  ];
  return (
    <div className={styles.overview} aria-busy={!ready}>
      {rows.map((r) => {
        const pct = r.total ? Math.round((r.n / r.total) * 100) : 0;
        return (
          <div key={r.label} className={styles.stat} data-tone={r.tone}>
            <p className="t-label">{r.label}</p>
            <p className={styles.statValue}>
              <span className="t-num">{ready ? r.n : '–'}</span>
              <span className={styles.statTotal}>/{r.total}</span>
            </p>
            <div className={styles.statTrack} role="progressbar" aria-valuemin={0} aria-valuemax={r.total} aria-valuenow={r.n} aria-label={r.label}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="t-meta">{r.total === 0 ? 'Sin datos verificados todavía' : `${pct} %`}</p>
          </div>
        );
      })}
    </div>
  );
}

export function RegionChecklist({ regions }: { regions: Ref[] }) {
  return (
    <ul role="list" className={styles.regionChecks}>
      {regions.map((r) => (
        <li key={r.id}>
          <Link href={r.href} className="link">
            {r.title}
          </Link>
          <MarkButton entryId={r.id} kind="visited" size="sm" />
        </li>
      ))}
    </ul>
  );
}

export function MissionTracker({ missions }: { missions: (Ref & { category: string })[] }) {
  if (missions.length === 0) {
    return (
      <p className={styles.empty}>
        La lista de misiones aparecerá aquí cuando publiquemos las guías de misiones verificadas. Podrás marcarlas como completadas desde cada guía
        o desde esta lista.
      </p>
    );
  }
  return (
    <ul role="list" className={styles.regionChecks}>
      {missions.map((m) => (
        <li key={m.id}>
          <Link href={m.href} className="link">
            {m.title}
          </Link>
          <MarkButton entryId={m.id} kind="completed" size="sm" />
        </li>
      ))}
    </ul>
  );
}
