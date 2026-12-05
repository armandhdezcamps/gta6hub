import { BRAND, BRAND_VARIANTS, type BrandVariant } from '@/lib/brand';

/**
 * Logo GTA6HUB. Mantiene siempre la proporción original (se fija la altura y el ancho
 * se calcula), elige la versión clara u oscura según el fondo y nunca baja de la altura
 * mínima legible de cada variante.
 */
export function BrandLogo({
  variant = 'horizontal',
  height,
  surface = 'dark',
  alt = BRAND.alt,
  decorative = false,
  priority = false,
  className,
  style,
}: {
  variant?: BrandVariant;
  /** Altura en píxeles CSS. */
  height: number;
  /** Fondo sobre el que se coloca: decide la versión monocroma clara u oscura. */
  surface?: 'dark' | 'light';
  alt?: string;
  /** Si va junto a texto que ya nombra la marca, el logo se oculta a lectores de pantalla. */
  decorative?: boolean;
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const v = BRAND_VARIANTS[variant];
  const h = Math.max(height, v.minHeight);
  const w = Math.round((v.width / v.height) * h);
  const src = surface === 'light' && v.light ? v.light : v.dark;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      width={w}
      height={h}
      alt={decorative ? '' : alt}
      aria-hidden={decorative || undefined}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      draggable={false}
      style={{ display: 'block', width: w, height: h, objectFit: 'contain', ...style }}
    />
  );
}
