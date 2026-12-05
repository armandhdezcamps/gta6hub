/**
 * Leónida: las seis regiones presentadas por Rockstar en la web oficial («Only in Leonida»).
 * La geografía ya no se dibuja aquí: el mapa usa el póster oficial (teselas) y cada
 * localización guarda su posición normalizada y su cuadrícula oficial en la base de datos.
 */
export interface RegionInfo {
  slug: string;
  name: string;
  code: string;
}

export const REGIONS: RegionInfo[] = [
  { slug: 'vice-city', name: 'Vice City', code: 'VC' },
  { slug: 'leonida-keys', name: 'Leonida Keys', code: 'LK' },
  { slug: 'grassrivers', name: 'Grassrivers', code: 'GR' },
  { slug: 'port-gellhorn', name: 'Port Gellhorn', code: 'PG' },
  { slug: 'ambrosia', name: 'Ambrosia', code: 'AM' },
  { slug: 'mount-kalaga', name: 'Mount Kalaga', code: 'MK' },
];

/** Dimensiones del póster oficial de referencia (coordenadas normalizadas 0..1). */
export const OFFICIAL_MAP = { width: 5775, height: 7900, tileSize: 256, maxZoom: 5 } as const;
