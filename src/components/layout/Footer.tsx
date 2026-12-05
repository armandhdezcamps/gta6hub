import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { latestUpdate } from '@/lib/content';
import { formatDate } from '@/lib/format';
import styles from './Footer.module.css';

const COLUMNS = [
  {
    title: 'Explorar',
    links: [
      { href: '/mapa', label: 'Mapa de Leónida' },
      { href: '/guias', label: 'Guías y walkthroughs' },
      { href: '/coleccionables', label: 'Coleccionables' },
      { href: '/garaje', label: 'Garaje y comparador' },
    ],
  },
  {
    title: 'Saber',
    links: [
      { href: '/noticias', label: 'Noticias' },
      { href: '/noticias/categoria/actualizaciones', label: 'Actualizaciones y parches' },
      { href: '/personajes', label: 'Personajes' },
      { href: '/secretos', label: 'Secretos y teorías' },
    ],
  },
  {
    title: 'Participar',
    links: [
      { href: '/comunidad', label: 'Comunidad' },
      { href: '/herramientas', label: 'Herramientas de jugador' },
      { href: '/registro', label: 'Crear cuenta' },
      { href: '/comunidad/normas', label: 'Normas de la comunidad' },
    ],
  },
  {
    title: 'GTA6HUB',
    links: [
      { href: '/metodologia', label: 'Metodología y verificación' },
      { href: '/aviso-legal', label: 'Aviso legal' },
      { href: '/privacidad', label: 'Privacidad y cookies' },
    ],
  },
];

export function Footer() {
  const updated = latestUpdate();
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.top}`}>
        <div className={styles.manifesto}>
          <BrandLogo variant="vertical" height={72} />
          <p className={styles.statement}>
            Una guía independiente de Leónida, escrita en español con fuentes citadas, y que no confunde un rumor con un hecho.
          </p>
          {updated && <p className="t-meta">Última actualización editorial · {formatDate(updated)}</p>}
        </div>
        <nav className={styles.columns} aria-label="Pie de página">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className={styles.colTitle}>{col.title}</p>
              <ul role="list">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={styles.link}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className={`wrap ${styles.legal}`}>
        <p>
          GTA6HUB es un proyecto independiente sin relación con Rockstar Games ni con Take-Two Interactive. Grand Theft Auto, Grand
          Theft Auto VI y sus logotipos son marcas de Take-Two Interactive Software, Inc. Las capturas, ilustraciones y el mapa oficial de GTA VI que se muestran son © Rockstar Games y se citan con su crédito.
        </p>
        <p className={styles.legalMeta}>© {new Date().getFullYear()} GTA6HUB</p>
      </div>
    </footer>
  );
}
