import type { VehicleStats } from '@/lib/types';
import styles from './StatBars.module.css';

export const STAT_LABELS = {
  speed: 'Velocidad punta',
  acceleration: 'Aceleración',
  braking: 'Frenada',
  traction: 'Tracción',
  offroad: 'Todoterreno',
} as const satisfies Record<keyof VehicleStats, string>;

export type StatKey = keyof typeof STAT_LABELS;
export const STAT_KEYS = Object.keys(STAT_LABELS) as StatKey[];

/** Estadísticas vacías: todas pendientes (nunca se estiman). */
export const EMPTY_STATS: VehicleStats = { speed: null, acceleration: null, braking: null, traction: null, offroad: null };

/** ¿Tiene el vehículo al menos una estadística medida? */
export function hasMeasuredStats(stats: VehicleStats | null | undefined): boolean {
  return !!stats && STAT_KEYS.some((k) => typeof stats[k] === 'number');
}

/**
 * Barras 0–10 con escala graduada. Un valor null se muestra como «Pendiente» con la pista
 * rayada: el diseño deja ver que el dato falta, en lugar de rellenarlo.
 */
export function StatBars({
  stats,
  highlight,
}: {
  stats: VehicleStats | null | undefined;
  highlight?: Partial<Record<StatKey, boolean>>;
}) {
  const s = stats ?? EMPTY_STATS;
  return (
    <dl className={styles.bars}>
      {STAT_KEYS.map((k) => {
        const raw = s[k];
        const known = typeof raw === 'number';
        const v = known ? Math.max(0, Math.min(10, raw)) : 0;
        return (
          <div key={k} className={styles.row} data-best={highlight?.[k] ? '' : undefined} data-pending={known ? undefined : ''}>
            <dt className={styles.label}>{STAT_LABELS[k]}</dt>
            <dd className={styles.track}>
              {known && <span className={styles.fill} style={{ width: `${v * 10}%` }} />}
              <span className={styles.ticks} aria-hidden="true" />
            </dd>
            <dd className={styles.value}>{known ? v.toFixed(1) : 'Pendiente'}</dd>
          </div>
        );
      })}
    </dl>
  );
}
