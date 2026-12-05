import Link from 'next/link';
import styles from './FilterBar.module.css';

export interface FilterItem {
  href: string;
  label: string;
  count?: number;
  active: boolean;
}

/**
 * Pestañas de filtro editoriales (enlaces reales: indexables y sin JavaScript).
 * Las opciones vacías se atenúan, pero siguen siendo navegables.
 */
export function FilterBar({ items, label }: { items: FilterItem[]; label: string }) {
  return (
    <nav aria-label={label} className={styles.bar}>
      <p className={styles.legend} aria-hidden="true">
        {label}
      </p>
      <ul role="list" className={`scroll-x ${styles.list}`}>
        {items.map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              className={styles.tab}
              aria-current={it.active ? 'page' : undefined}
              data-empty={it.count === 0 || undefined}
              scroll={false}
            >
              {it.label}
              {typeof it.count === 'number' && <span className={styles.count}>{it.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
