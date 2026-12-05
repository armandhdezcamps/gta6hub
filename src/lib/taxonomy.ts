import type { EntryType, MarkKind, Role, Spoiler, Verification } from './types';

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
  secret: { singular: 'Expediente', plural: 'Secretos' },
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
