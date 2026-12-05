import { getAsset, isDisplayable, largestUrl, srcSet, type Asset } from '@/lib/assets';
import styles from './Photo.module.css';

interface PhotoProps {
  /** Id del registro central de recursos. */
  id: string | null | undefined;
  /** Variante para móvil (dirección de arte: otro encuadre del mismo motivo). */
  mobileId?: string | null;
  /** Media query en la que se usa la variante móvil. */
  mobileMedia?: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  /** Relación de aspecto del marco, p. ej. «16 / 9». Sin ella, la imagen conserva la suya. */
  ratio?: string;
  /** Punto focal para el recorte (object-position), p. ej. «50% 20%» en retratos. */
  position?: string;
  /** Dónde mostrar el crédito obligatorio. */
  credit?: 'overlay' | 'below' | 'none';
  /** Qué hacer si la imagen no se puede publicar: ocultarla o mostrar un estado honesto. */
  fallback?: 'hide' | 'panel';
  /** En el estado sin imagen, enlazar a la galería oficial. Desactívalo si la foto ya está dentro de un enlace
   *  (un <a> dentro de otro es HTML inválido y rompe la hidratación). */
  fallbackLink?: boolean;
  className?: string;
}

/**
 * Fotografía editorial a partir del registro de recursos: WebP responsive, recorte por punto
 * focal y crédito. Si los derechos no permiten mostrarla (OFFICIAL_MEDIA=off o recurso
 * excluido), no se inventa un sustituto: se oculta o se muestra un estado editorial limpio.
 */
export function Photo({
  id,
  mobileId,
  mobileMedia = '(max-width: 760px)',
  alt,
  sizes = '100vw',
  priority = false,
  ratio,
  position = '50% 50%',
  credit = 'overlay',
  fallback = 'hide',
  fallbackLink = true,
  className,
}: PhotoProps) {
  const asset = getAsset(id);
  const mobile = getAsset(mobileId);
  if (!isDisplayable(asset)) {
    if (fallback === 'hide' || !asset) return null;
    return <PhotoUnavailable asset={asset} ratio={ratio} className={className} link={fallbackLink} />;
  }
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={largestUrl(asset)}
      srcSet={srcSet(asset)}
      sizes={sizes}
      alt={alt}
      width={asset.width ?? undefined}
      height={asset.height ?? undefined}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={styles.img}
      style={{ objectPosition: position }}
    />
  );
  return (
    <figure className={`${styles.figure} ${className ?? ''}`} data-credit={credit}>
      <div className={styles.frame} style={ratio ? { aspectRatio: ratio } : undefined} data-fill={ratio ? '' : undefined}>
        {isDisplayable(mobile) ? (
          <picture>
            <source media={mobileMedia} srcSet={srcSet(mobile)} sizes="100vw" />
            {img}
          </picture>
        ) : (
          img
        )}
        {credit === 'overlay' && asset.credit && <span className={styles.creditOverlay}>{asset.credit}</span>}
      </div>
      {credit === 'below' && asset.credit && <figcaption className={styles.creditBelow}>{asset.credit}</figcaption>}
    </figure>
  );
}

function PhotoUnavailable({ asset, ratio, className, link }: { asset: Asset; ratio?: string; className?: string; link: boolean }) {
  return (
    <div className={`${styles.unavailable} ${className ?? ''}`} style={{ aspectRatio: ratio ?? '16 / 9' }}>
      <p className={styles.unavailableLabel}>Imagen oficial</p>
      <p className={styles.unavailableText}>
        {asset.allowedUse === 'excluded'
          ? 'Este recurso no se publica en GTA6HUB.'
          : 'Pendiente de confirmar los permisos de publicación.'}
      </p>
      {link && asset.source.url && (
        <a href={asset.source.url} target="_blank" rel="noopener noreferrer" className={styles.unavailableLink}>
          Ver en la galería de Rockstar ↗
        </a>
      )}
    </div>
  );
}
