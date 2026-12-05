import registry from './registry.json';

/**
 * Sistema central de recursos.
 * - Los originales permanecen en sus carpetas (GTAVI_Screenshots, GTAVI_Artwork_Wallpapers, LOGOS_GTA).
 * - El registro (registry.json) lo genera scripts/build-asset-registry.mjs.
 * - Las imágenes se sirven optimizadas (WebP, varios anchos) por /img/{id}/{w}.webp.
 *
 * Derechos: el material oficial de Rockstar NO tiene licencia explícita de redistribución.
 * Solo se muestra si OFFICIAL_MEDIA=on (decisión del titular del sitio). Con el interruptor
 * apagado, los componentes muestran un estado editorial limpio y enlazan a la fuente oficial.
 */

export type AllowedUse = 'editorial-gated' | 'brand' | 'excluded';

export interface Asset {
  id: string;
  path: string;
  name: string;
  category: string;
  kind: string;
  subject: string;
  variant?: string;
  description: string;
  provenance: 'rockstar-official' | 'gta6hub-brand' | 'unknown';
  owner: string;
  source: { label: string; url: string | null; archive?: string };
  license: string;
  allowedUse: AllowedUse;
  reviewStatus: 'pending-rights' | 'approved' | 'excluded';
  exclusionReason?: string;
  credit: string | null;
  width: number | null;
  height: number | null;
  bytes: number;
  sha256: string;
  addedAt: string;
}

const ASSETS = registry as Asset[];
const BY_ID = new Map(ASSETS.map((a) => [a.id, a]));

/** Anchos servidos. El original nunca se sirve tal cual. */
export const WIDTHS = [480, 960, 1440, 2048, 2880] as const;
export type Width = (typeof WIDTHS)[number];

export function officialMediaEnabled(): boolean {
  return process.env.OFFICIAL_MEDIA === 'on';
}

export function getAsset(id: string | null | undefined): Asset | null {
  return id ? (BY_ID.get(id) ?? null) : null;
}

export function isDisplayable(asset: Asset | null): asset is Asset {
  if (!asset) return false;
  if (asset.allowedUse === 'excluded') return false;
  if (asset.allowedUse === 'editorial-gated') return officialMediaEnabled();
  return true;
}

export function listAssets(filter: Partial<Pick<Asset, 'subject' | 'kind' | 'category'>> = {}): Asset[] {
  return ASSETS.filter(
    (a) =>
      (!filter.subject || a.subject === filter.subject) &&
      (!filter.kind || a.kind === filter.kind) &&
      (!filter.category || a.category === filter.category),
  );
}

export function allAssets(): Asset[] {
  return ASSETS;
}

export function assetUrl(id: string, w: Width) {
  return `/img/${id}/${w}.webp`;
}

/** srcset limitado al ancho real del original (no se amplía nunca). */
export function srcSet(asset: Asset) {
  const max = asset.width ?? 2880;
  const widths = WIDTHS.filter((w) => w <= max);
  if (!widths.length) widths.push(480);
  return widths.map((w) => `${assetUrl(asset.id, w)} ${w}w`).join(', ');
}

export function largestUrl(asset: Asset, cap: Width = 1440) {
  const max = asset.width ?? cap;
  const w = [...WIDTHS].reverse().find((x) => x <= Math.min(max, cap)) ?? 480;
  return assetUrl(asset.id, w);
}

const GROUP_NAMES: Record<string, string> = {
  'screenshot|lugares': 'Capturas oficiales · lugares',
  'screenshot|personajes': 'Capturas oficiales · personajes',
  'artwork|personajes': 'Ilustraciones oficiales · personajes',
  'artwork|arte': 'Ilustraciones oficiales',
  'artwork|portadas': 'Portadas oficiales',
  'postcard|postales': 'Postales oficiales',
  'map|mapa': 'Mapa oficial',
};

/** Recursos publicables ofrecidos en el selector del editor (excluye marca propia y excluidos). */
export function editorAssets() {
  return ASSETS.filter((a) => a.allowedUse === 'editorial-gated').map((a) => ({
    id: a.id,
    label: `${a.id}${a.width ? ` · ${a.width}×${a.height}` : ''}`,
    group: GROUP_NAMES[`${a.kind}|${a.category}`] ?? a.category,
    displayable: isDisplayable(a),
  }));
}
