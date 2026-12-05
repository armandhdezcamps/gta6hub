import Link from 'next/link';
import { Icon } from './Icon';
import styles from './Pagination.module.css';

/** Paginación con enlaces reales (rastreables). `base` puede incluir ya otros parámetros. */
export function Pagination({ page, pages, base }: { page: number; pages: number; base: string }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const url = new URL(base, 'http://x');
    if (p > 1) url.searchParams.set('pagina', String(p));
    else url.searchParams.delete('pagina');
    return `${url.pathname}${url.search}`;
  };
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav className={styles.nav} aria-label="Paginación">
      {page > 1 ? (
        <Link href={href(page - 1)} className={styles.step} rel="prev">
          <Icon name="arrowLeft" size={16} /> Anterior
        </Link>
      ) : (
        <span className={styles.step} aria-disabled="true">
          <Icon name="arrowLeft" size={16} /> Anterior
        </span>
      )}
      <ol role="list" className={styles.pages}>
        {nums.map((n, i) => (
          <li key={n}>
            {i > 0 && nums[i - 1] !== n - 1 && <span className={styles.gap}>…</span>}
            <Link href={href(n)} className={styles.page} aria-current={n === page ? 'page' : undefined}>
              {n}
            </Link>
          </li>
        ))}
      </ol>
      {page < pages ? (
        <Link href={href(page + 1)} className={styles.step} rel="next">
          Siguiente <Icon name="arrowRight" size={16} />
        </Link>
      ) : (
        <span className={styles.step} aria-disabled="true">
          Siguiente <Icon name="arrowRight" size={16} />
        </span>
      )}
    </nav>
  );
}

export function parsePage(raw: string | string[] | undefined): number {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(n) && n > 0 && n < 10_000 ? n : 1;
}
