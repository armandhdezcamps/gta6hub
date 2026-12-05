export const ENTRY_TYPES = ['news', 'guide', 'character', 'vehicle', 'secret', 'location'] as const;
export type EntryType = (typeof ENTRY_TYPES)[number];

/** Cinco niveles de procedencia, de más a menos sólido. */
export const VERIFICATIONS = ['official', 'ingame', 'community', 'theory', 'pending'] as const;
export type Verification = (typeof VERIFICATIONS)[number];

export const SPOILERS = ['none', 'minor', 'major'] as const;
export type Spoiler = (typeof SPOILERS)[number];

export const STATUSES = ['draft', 'published', 'archived'] as const;
export type EntryStatus = (typeof STATUSES)[number];

export const ROLES = ['user', 'editor', 'moderator', 'admin'] as const;
export type Role = (typeof ROLES)[number];

export const MARK_KINDS = ['favorite', 'visited', 'collected', 'completed'] as const;
export type MarkKind = (typeof MARK_KINDS)[number];

/** Procedencia de un dato. Nunca se inventan URLs: si no hay enlace, se deja vacío. */
export interface Source {
  label: string;
  url?: string;
  /** Fecha de publicación de la fuente (AAAA-MM-DD). */
  date?: string;
  /** Autor, medio u organización que publica la fuente. */
  publisher?: string;
  /** Fecha en que la redacción consultó la fuente (AAAA-MM-DD). */
  accessed?: string;
  /** Licencia o permiso del recurso, cuando aplica. */
  license?: string;
  /** Qué se comprobó exactamente: rótulo, pie de foto, minuto de vídeo, fichero de evidencia… */
  evidence?: string;
}

export interface Media {
  id: number;
  file: string;
  mime: string;
  width: number | null;
  height: number | null;
  alt: string;
  credit: string;
  license: string;
  source_url: string | null;
}

/* ---------- Datos específicos por tipo (columna JSON `data`) ---------- */

export interface CharacterData {
  role: 'protagonista' | 'secundario';
  fullName?: string;
  monogram?: string;
  affiliation?: string;
  revealed?: string;
  /** Retrato principal y galería (ids del registro de recursos). */
  portrait?: string;
  /** Punto focal del retrato para recortes verticales (object-position), p. ej. «46% 20%». */
  portraitFocus?: string;
  gallery?: string[];
  /** Cada relación cita la fuente que la documenta. */
  relations?: { slug: string; label: string; source?: string }[];
  facts?: { text: string; source?: string }[];
  appearances?: { label: string; date?: string }[];
}

/**
 * Vehículo. Las estadísticas solo se rellenan con datos medidos y con su escala declarada;
 * los valores desconocidos quedan en null (nunca se estiman).
 */
export interface VehicleStats {
  speed: number | null;
  acceleration: number | null;
  braking: number | null;
  traction: number | null;
  offroad: number | null;
}
export interface VehicleData {
  manufacturer?: string | null;
  vehicleType?: 'car' | 'motorcycle' | 'boat' | 'aircraft' | 'utility' | 'other';
  edition?: string | null;
  obtain?: string | null;
  stats?: VehicleStats | null;
  statsScale?: string | null;
  statsConditions?: string | null;
  officialCaption?: string | null;
}

export interface SecretData {
  caseNumber?: string;
  region?: string;
  /** Descripción legible de la localización (o «No aplica»). */
  location?: string;
  /** Enlace a una localización del mapa (slug), si existe. */
  locationSlug?: string;
  /** Fecha en que se documentó el hallazgo (AAAA-MM-DD). */
  discoveredAt?: string;
  evidence?: string[];
}

export const PRECISIONS = ['exact', 'approximate', 'area', 'unknown'] as const;
export type Precision = (typeof PRECISIONS)[number];

/**
 * Localización sobre el mapa oficial de Leónida.
 * x/y normalizados 0..1 respecto al póster oficial (null = posición pendiente).
 */
/**
 * Nivel de evidencia de un lugar del mapa (cinco niveles que nunca se mezclan).
 * Si una entrada no lo fija, se deduce de su verificación (ver `evidenceOf` en taxonomy).
 */
export const EVIDENCE_LEVELS = ['official', 'visual', 'community', 'hypothesis', 'unverified'] as const;
export type Evidence = (typeof EVIDENCE_LEVELS)[number];

export interface LocationData {
  x: number | null;
  y: number | null;
  precision: Precision;
  /** Cuadrícula oficial del póster (columna 1-9, fila A-M), p. ej. «G7». */
  grid?: string;
  /** Rótulo tal y como aparece impreso en el mapa oficial. */
  mapLabel?: string;
  /** Slug de la región de Rockstar, solo si una fuente lo documenta. */
  region?: string;
  note?: string;
  evidence?: Evidence;
  /** Tipo concreto dentro de la categoría: «Bahía», «Tienda de ropa», «Interestatal»… */
  subcategory?: string;
  /** Lugar cuyo rótulo presta la posición (precisión «zona»): la fuente nombra el barrio, no la dirección. */
  anchor?: string;
  /** Procedencia de la coordenada: píxel original en el póster imprimible o lugar del que se hereda. */
  coordSource?: { system: 'poster-5775x7900'; px: [number, number] } | { inheritedFrom: string };
  /** Otras posiciones del mismo elemento (p. ej. escudos de una carretera). */
  points?: { x: number; y: number; label: string }[];
  /** Referencia documental concreta: qué dice la fuente y dónde. */
  reference?: string;
  /** Lugares relacionados por la fuente (slugs de location). */
  related?: string[];
  /** Personajes relacionados por la fuente (slugs de character). */
  characters?: string[];
  /** Última revisión editorial (AAAA-MM-DD). */
  reviewedAt?: string;
}

export interface GuideData {
  difficulty?: string;
  mission?: { order: number; protagonist?: string };
}

export interface NewsData {
  eventDate?: string;
}

export type EntryData = CharacterData | VehicleData | SecretData | LocationData | GuideData | NewsData | Record<string, unknown>;

export interface Category {
  id: number;
  type: EntryType;
  slug: string;
  name: string;
  description: string;
  position: number;
}

export interface Entry<D = Record<string, unknown>> {
  id: number;
  type: EntryType;
  slug: string;
  locale: string;
  title: string;
  kicker: string;
  excerpt: string;
  body: string;
  status: EntryStatus;
  verification: Verification;
  spoiler: Spoiler;
  isDemo: boolean;
  featured: boolean;
  data: D;
  sources: Source[];
  seoTitle: string | null;
  seoDescription: string | null;
  category: Pick<Category, 'id' | 'slug' | 'name'> | null;
  cover: Media | null;
  /** Imagen del registro central de recursos (id). */
  imageAsset: string | null;
  authorName: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SessionUser {
  id: number;
  email: string;
  username: string;
  role: Role;
  bio: string;
  createdAt: string;
}
