/**
 * Registro central de la identidad GTA6HUB.
 * Todas las rutas de logos pasan por aquí: ningún componente escribe una ruta a mano.
 * Originales intactos en LOGOS_GTA/; derivados generados por scripts/split-logo-sheet.mjs
 * y scripts/build-brand.mjs en public/assets/brand/.
 */

export const BRAND = {
  name: 'GTA6HUB',
  tagline: 'La publicación independiente de GTA VI en español',
  alt: 'GTA6HUB',
} as const;

export type BrandVariant =
  | 'primary'
  | 'vertical'
  | 'horizontal'
  | 'compact'
  | 'isotype'
  | 'avatar'
  | 'mono-vertical'
  | 'mono-horizontal'
  | 'micro'
  | 'watermark';

interface VariantFile {
  /** Versión para fondos oscuros (por defecto). */
  dark: string;
  /** Versión para fondos claros (si existe una distinta). */
  light?: string;
  width: number;
  height: number;
  /** Altura mínima recomendada en píxeles CSS (por debajo pierde legibilidad). */
  minHeight: number;
  use: string;
}

const B = '/assets/brand';

export const BRAND_VARIANTS: Record<BrandVariant, VariantFile> = {
  primary: {
    dark: `${B}/logos/logo-primary-960.webp`,
    width: 960,
    height: 533,
    minHeight: 72,
    use: 'Identidad principal: portada, pantalla de bienvenida, 404, portada social.',
  },
  vertical: {
    dark: `${B}/logos/logo-vertical.webp`,
    width: 608,
    height: 288,
    minHeight: 56,
    use: 'Composiciones editoriales y pie de página.',
  },
  horizontal: {
    dark: `${B}/logos/logo-horizontal.webp`,
    width: 672,
    height: 196,
    minHeight: 22,
    use: 'Cabecera, navegación, cabeceras de contenido.',
  },
  compact: {
    dark: `${B}/logos/logo-compact.webp`,
    width: 352,
    height: 204,
    minHeight: 40,
    use: 'Bloques pequeños, panel de administración.',
  },
  isotype: {
    dark: `${B}/symbols/isotype.webp`,
    width: 232,
    height: 264,
    minHeight: 20,
    use: 'Favicon, indicadores, cargadores, aplicación web.',
  },
  avatar: {
    dark: `${B}/social/avatar.webp`,
    width: 304,
    height: 300,
    minHeight: 32,
    use: 'Perfiles sociales, comunidad, icono de acceso.',
  },
  'mono-vertical': {
    dark: `${B}/logos/logo-monochrome-stacked.webp`,
    light: `${B}/logos/logo-monochrome-stacked-black.webp`,
    width: 324,
    height: 188,
    minHeight: 40,
    use: 'Contextos donde el color no procede (sobre fotografía, impresos).',
  },
  'mono-horizontal': {
    dark: `${B}/logos/logo-monochrome-horizontal.webp`,
    light: `${B}/logos/logo-monochrome-horizontal-black.webp`,
    width: 548,
    height: 152,
    minHeight: 18,
    use: 'Créditos, firmas, superficies claras.',
  },
  micro: {
    dark: `${B}/symbols/micro-logo.webp`,
    light: `${B}/symbols/micro-logo-black.png`,
    width: 184,
    height: 188,
    minHeight: 14,
    use: 'Firma de la redacción, atribuciones, espacios mínimos.',
  },
  watermark: {
    dark: `${B}/watermarks/watermark-light.png`,
    light: `${B}/watermarks/watermark-dark.png`,
    width: 324,
    height: 188,
    minHeight: 40,
    use: 'Solo sobre material propio (nunca sobre imágenes de Rockstar).',
  },
};

export const SOCIAL_COVER = `${B}/social/social-cover.png`;
