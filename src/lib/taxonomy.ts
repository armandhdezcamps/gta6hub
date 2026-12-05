import type { EntryType, Evidence, MarkKind, Role, Spoiler, Verification } from './types';

/** Rutas públicas por tipo de contenido. Fuente única para enlaces, sitemap y breadcrumbs. */
export const TYPE_ROUTES: Record<EntryType, string> = {
  news: '/noticias',
  guide: '/guias',
  character: '/personajes',
  vehicle: '/garaje',
  secret: '/secretos',
  location: '/mapa',
};

export const TYPE_LABELS: Record<EntryType, { singular: string; plural: string }> = {
  news: { singular: 'Noticia', plural: 'Noticias' },
  guide: { singular: 'Guía', plural: 'Guías' },
  character: { singular: 'Personaje', plural: 'Personajes' },
  vehicle: { singular: 'Vehículo', plural: 'Garaje' },
  secret: { singular: 'Secreto', plural: 'Secretos' },
  location: { singular: 'Localización', plural: 'Mapa' },
};

export function entryHref(type: EntryType, slug: string) {
  if (type === 'location') return `/mapa/${slug}`;
  return `${TYPE_ROUTES[type]}/${slug}`;
}

export const VERIFICATION_META: Record<Verification, { label: string; short: string; description: string }> = {
  official: {
    label: 'Confirmado oficialmente',
    short: 'Oficial',
    description: 'Publicado por Rockstar Games (Newswire, web oficial, mapa o material de prensa), con la fuente enlazada.',
  },
  ingame: {
    label: 'Verificado en el juego',
    short: 'En el juego',
    description: 'Comprobado por la redacción dentro de GTA VI, con evidencia (captura o grabación) registrada.',
  },
  community: {
    label: 'Documentado por la comunidad',
    short: 'Comunidad',
    description: 'Recogido por fuentes comunitarias identificadas. No lo ha confirmado Rockstar ni lo ha comprobado la redacción.',
  },
  theory: {
    label: 'Teoría',
    short: 'Teoría',
    description: 'Interpretación o hipótesis. Se presenta como tal y nunca como un hecho.',
  },
  pending: {
    label: 'Pendiente de verificación',
    short: 'Pendiente',
    description: 'Información recibida que todavía no se ha podido comprobar.',
  },
};

export const PRECISION_META: Record<'exact' | 'approximate' | 'area' | 'unknown', { label: string; description: string }> = {
  exact: { label: 'Exacta', description: 'Coordenada medida en el juego.' },
  approximate: {
    label: 'Aproximada',
    description: 'Posición del rótulo impreso en el mapa oficial. Señala el lugar, no una coordenada de juego.',
  },
  area: { label: 'Zona general', description: 'Solo se conoce el área (condado, región o grupo de islas).' },
  unknown: { label: 'Sin posición', description: 'El lugar está documentado, pero su ubicación aún no.' },
};

/**
 * Cinco niveles de evidencia para el mapa. Nunca se mezclan: cada lugar lleva uno y se muestra.
 * El orden es de más a menos sólido.
 */
export const EVIDENCE_META: Record<Evidence, { label: string; short: string; description: string }> = {
  official: {
    label: 'Confirmado oficialmente',
    short: 'Oficial',
    description: 'Rockstar lo nombra o lo rotula: mapa oficial, web del juego, Newswire o material de prensa.',
  },
  visual: {
    label: 'Identificado visualmente con evidencia',
    short: 'Identificado',
    description: 'Se ve en una captura, un tráiler o en partida, y la evidencia (imagen o minuto) queda registrada.',
  },
  community: {
    label: 'Identificación comunitaria bien fundamentada',
    short: 'Comunidad',
    description: 'Lo documenta una fuente comunitaria identificada, con su evidencia. Ni Rockstar ni la redacción lo han confirmado.',
  },
  hypothesis: {
    label: 'Hipótesis',
    short: 'Hipótesis',
    description: 'Interpretación razonada sin confirmar. Se presenta como hipótesis, nunca como un hecho.',
  },
  unverified: {
    label: 'Sin verificar',
    short: 'Sin verificar',
    description: 'Dato recibido que todavía no se ha podido comprobar.',
  },
};

const EVIDENCE_FROM_VERIFICATION: Record<Verification, Evidence> = {
  official: 'official',
  ingame: 'visual',
  community: 'community',
  theory: 'hypothesis',
  pending: 'unverified',
};

/** Nivel de evidencia de un lugar: el fijado en sus datos o, si no lo tiene, el que corresponde a su verificación. */
export function evidenceOf(verification: Verification, data?: { evidence?: Evidence } | null): Evidence {
  return data?.evidence ?? EVIDENCE_FROM_VERIFICATION[verification];
}

export const SPOILER_META: Record<Spoiler, { label: string; description: string }> = {
  none: { label: 'Sin spoilers', description: 'No revela nada de la historia.' },
  minor: { label: 'Spoilers leves', description: 'Menciona situaciones de los primeros compases o del material promocional.' },
  major: { label: 'Spoilers', description: 'Revela detalles importantes de la trama.' },
};

export const ROLE_LABELS: Record<Role, string> = {
  user: 'Jugador',
  editor: 'Editor',
  moderator: 'Moderador',
  admin: 'Administrador',
};

export const MARK_LABELS: Record<MarkKind, string> = {
  favorite: 'Favorito',
  visited: 'Visitado',
  collected: 'Recogido',
  completed: 'Completado',
};

export const POST_KINDS = {
  discovery: { label: 'Descubrimiento', plural: 'Descubrimientos' },
  theory: { label: 'Teoría', plural: 'Teorías' },
  question: { label: 'Pregunta', plural: 'Preguntas' },
} as const;
export type PostKind = keyof typeof POST_KINDS;

export const REPORT_REASONS = {
  spam: 'Spam o publicidad',
  abuse: 'Acoso o lenguaje ofensivo',
  spoiler: 'Spoiler sin avisar',
  misinformation: 'Información falsa presentada como cierta',
  other: 'Otro motivo',
} as const;
export type ReportReason = keyof typeof REPORT_REASONS;

/** Fecha oficial de lanzamiento en consolas (Rockstar Newswire, 19 nov 2026). */
export const LAUNCH_DATE = '2026-11-19';
