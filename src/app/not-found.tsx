import Link from 'next/link';
import type { Metadata } from 'next';
import { BrandLogo } from '@/components/brand/BrandLogo';
import styles from './not-found.module.css';

export const metadata: Metadata = { title: 'Página no encontrada', robots: { index: false } };

export default function NotFound() {
  return (
    <section className={`wrap ${styles.page}`}>
      <BrandLogo variant="isotype" height={120} decorative className={styles.mark} />
      <div className={styles.copy}>
        <p className="t-kicker t-kicker--accent">Error 404 · Fuera del mapa</p>
        <h1 className="t-display">Aquí no hay nada.</h1>
        <p className="t-lead">La página que buscas no existe, ha cambiado de dirección o todavía no la hemos publicado.</p>
        <div className="cluster">
          <Link href="/" className="btn btn--primary">
            Volver a la portada
          </Link>
          <Link href="/mapa" className="btn">
            Abrir el mapa
          </Link>
          <Link href="/buscar" className="btn btn--ghost">
            Buscar
          </Link>
        </div>
      </div>
    </section>
  );
}
