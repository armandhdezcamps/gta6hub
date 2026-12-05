import { Breadcrumbs, type Crumb } from '@/components/ui/Breadcrumbs';
import styles from './SectionMasthead.module.css';

/**
 * Cabecera de sección. Comparte estructura (migas, antetítulo, titular) pero cada sección
 * decide su composición con `aside` (columna derecha) y `children` (franja inferior).
 */
export function SectionMasthead({
  crumbs,
  kicker,
  title,
  lede,
  aside,
  children,
  tone,
}: {
  crumbs: Crumb[];
  kicker: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  aside?: React.ReactNode;
  children?: React.ReactNode;
  tone?: 'night';
}) {
  return (
    <header className={`${styles.masthead} ${tone === 'night' ? 'surface-night' : ''}`}>
      <div className="wrap">
        <Breadcrumbs items={crumbs} />
        <div className={styles.grid} data-has-aside={aside ? '' : undefined}>
          <div className={styles.copy}>
            <p className="t-kicker t-kicker--accent">{kicker}</p>
            <h1 className={`t-display ${styles.title}`}>{title}</h1>
            {lede && <div className={`t-lead ${styles.lede}`}>{lede}</div>}
          </div>
          {aside && <div className={styles.aside}>{aside}</div>}
        </div>
        {children && <div className={styles.bottom}>{children}</div>}
      </div>
    </header>
  );
}
