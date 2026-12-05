import type { Entry } from '@/lib/types';
import { Photo } from '@/components/media/Photo';
import styles from './Cover.module.css';

interface CoverProps {
  entry: Entry<object>;
  ratio?: string;
  priority?: boolean;
  sizes?: string;
  showCredit?: boolean;
  position?: string;
  className?: string;
  fallback?: 'hide' | 'panel';
  /** Fuerza la posición del crédito (en miniaturas se usa 'none' con un crédito de sección). */
  credit?: 'overlay' | 'below' | 'none';
}

/**
 * Imagen principal de una entrada: primero una subida propia con licencia (panel de medios);
 * si no, la imagen asignada del registro de recursos. Sin imagen publicable no se dibuja
 * ningún sustituto: la composición queda tipográfica.
 */
export function Cover({ entry, ratio = '16 / 10', priority, sizes = '100vw', showCredit = false, position, className, fallback = 'hide', credit }: CoverProps) {
  if (entry.cover) {
    const m = entry.cover;
    return (
      <figure className={`${styles.figure} ${className ?? ''}`}>
        <div className={styles.frame} style={{ aspectRatio: ratio }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/media/${m.file}`}
            alt={m.alt}
            width={m.width ?? undefined}
            height={m.height ?? undefined}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding="async"
            sizes={sizes}
            style={position ? { objectPosition: position } : undefined}
          />
        </div>
        {showCredit && (
          <figcaption className={styles.credit}>
            {m.credit} · {m.license}
          </figcaption>
        )}
      </figure>
    );
  }
  if (entry.imageAsset) {
    return (
      <Photo
        id={entry.imageAsset}
        alt={entry.title}
        ratio={ratio}
        priority={priority}
        sizes={sizes}
        position={position}
        credit={credit ?? (showCredit ? 'below' : 'overlay')}
        fallback={fallback}
        className={className}
      />
    );
  }
  return null;
}
