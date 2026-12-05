import { Photo } from '@/components/media/Photo';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { getAsset, isDisplayable } from '@/lib/assets';
import styles from './AuthLayout.module.css';

const ART = 'jason-and-lucia-rooftop-portrait';

/** Composición partida: ilustración oficial (si se puede publicar) o la marca + formulario. */
export function AuthLayout({ title, lede, children }: { title: string; lede: string; children: React.ReactNode }) {
  const art = isDisplayable(getAsset(ART));
  return (
    <div className={styles.layout}>
      <div className={styles.art} data-brand={!art || undefined}>
        {art ? (
          <Photo id={ART} alt="Jason y Lucia sobre una azotea de Vice City (ilustración oficial)" ratio="auto" position="50% 30%" priority sizes="(max-width: 860px) 1px, 55vw" className={styles.photo} />
        ) : (
          <BrandLogo variant="primary" height={220} decorative />
        )}
      </div>
      <div className={styles.panel}>
        <div className={styles.inner}>
          <BrandLogo variant="horizontal" height={28} decorative />
          <h1 className="t-h1">{title}</h1>
          <p className="t-muted">{lede}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
