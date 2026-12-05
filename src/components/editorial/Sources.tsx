import type { Source, Verification } from '@/lib/types';
import { formatDate } from '@/lib/format';
import { VERIFICATION_META } from '@/lib/taxonomy';
import { Icon } from '@/components/ui/Icon';
import { VerificationBadge } from '@/components/ui/Badges';
import { BrandLogo } from '@/components/brand/BrandLogo';
import styles from './Sources.module.css';

/**
 * Procedencia de una ficha: cada fuente con su editor, fecha de publicación, fecha de consulta,
 * evidencia comprobada y licencia (cuando se conocen). Los enlaces externos se abren aparte y no
 * transmiten referer. Nada se rellena si falta: un campo vacío no se muestra.
 */
export function Sources({
  sources,
  title = 'Fuentes y procedencia',
  updatedAt,
  verification,
  author = 'Redacción GTA6HUB',
  surface = 'dark',
}: {
  sources: Source[];
  title?: string;
  updatedAt?: string;
  verification?: Verification;
  author?: string;
  /** Fondo de la ficha: elige la versión clara u oscura del micrologo de la firma. */
  surface?: 'dark' | 'light';
}) {
  if (!sources.length && !verification) return null;
  return (
    <section className={styles.sources} aria-label={title}>
      <p className="t-label">{title}</p>
      {verification && (
        <div className={styles.summary}>
          <VerificationBadge value={verification} long />
          <span className="t-small t-subtle">{VERIFICATION_META[verification].description}</span>
        </div>
      )}
      {sources.length > 0 ? (
        <ol role="list">
          {sources.map((s, i) => (
            <li key={i} className={styles.item}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.body}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                    {s.label} <Icon name="external" size={12} />
                  </a>
                ) : (
                  <span className={styles.label}>{s.label}</span>
                )}
                {(s.publisher || s.date || s.accessed) && (
                  <span className={styles.meta}>
                    {[s.publisher, s.date && `publicado el ${formatDate(s.date)}`, s.accessed && `consultado el ${formatDate(s.accessed)}`]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                )}
                {s.evidence && <span className={styles.evidence}>Evidencia: {s.evidence}</span>}
                {s.license && <span className={styles.meta}>Licencia: {s.license}</span>}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="t-small t-muted">Sin fuente publicada todavía: el dato se trata como pendiente de verificación.</p>
      )}
      {(updatedAt || author) && (
        <p className={styles.footer}>
          {/* Micrologo: uso previsto en la guía de marca para la firma de la redacción. */}
          <BrandLogo variant="micro" height={16} surface={surface} decorative className={styles.signature} />
          <span>
            {author}
            {updatedAt ? ` · Ficha revisada el ${formatDate(updatedAt)}` : ''}
          </span>
        </p>
      )}
    </section>
  );
}
