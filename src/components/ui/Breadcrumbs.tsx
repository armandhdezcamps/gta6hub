import Link from 'next/link';
import { breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from './JsonLd';
import styles from './Breadcrumbs.module.css';

export interface Crumb {
  name: string;
  path: string;
}

/** Migas de pan visibles + BreadcrumbList. El primer elemento (Portada) se añade siempre. */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const all = [{ name: 'Portada', path: '/' }, ...items];
  return (
    <>
      <nav aria-label="Ruta de navegación" className={`${styles.nav} ${className ?? ''}`}>
        <ol role="list" className={styles.list}>
          {all.map((c, i) => {
            const last = i === all.length - 1;
            return (
              <li key={c.path} className={styles.item}>
                {last ? (
                  <span aria-current="page" className={styles.current}>
                    {c.name}
                  </span>
                ) : (
                  <Link href={c.path} className={styles.link}>
                    {c.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  );
}
