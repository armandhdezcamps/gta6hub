'use client';

import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { MAX_COMPARE, useCompare } from './compare-store';
import styles from './CompareTray.module.css';

/** Bandeja fija con la selección del comparador. */
export function CompareTray({ names }: { names: Record<string, string> }) {
  const { list, toggle, clear } = useCompare();
  const valid = list.filter((s) => names[s]);
  if (valid.length === 0) return null;
  return (
    <div className={styles.tray} role="region" aria-label="Comparador">
      <div className={`wrap ${styles.inner}`}>
        <p className="t-label">
          Comparador · {valid.length}/{MAX_COMPARE}
        </p>
        <ul role="list" className={styles.slots}>
          {Array.from({ length: MAX_COMPARE }, (_, i) => {
            const slug = valid[i];
            return (
              <li key={i} className={styles.slot} data-empty={!slug || undefined}>
                {slug ? (
                  <>
                    <span>{names[slug]}</span>
                    <button type="button" onClick={() => toggle(slug)} aria-label={`Quitar ${names[slug]} del comparador`}>
                      <Icon name="close" size={14} />
                    </button>
                  </>
                ) : (
                  <span>Hueco libre</span>
                )}
              </li>
            );
          })}
        </ul>
        <div className={styles.actions}>
          <button type="button" className="btn btn--sm btn--ghost" onClick={clear}>
            Vaciar
          </button>
          <Link
            href={`/garaje/comparar?v=${valid.join(',')}`}
            className="btn btn--sm btn--primary"
            aria-disabled={valid.length < 2}
          >
            Comparar {valid.length < 2 ? '(mín. 2)' : ''}
          </Link>
        </div>
      </div>
    </div>
  );
}
