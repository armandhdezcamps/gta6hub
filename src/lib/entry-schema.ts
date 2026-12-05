import { z } from 'zod';
import { EVIDENCE_LEVELS, type EntryType } from './types';

/**
 * Validación de la columna JSON `data` según el tipo de entrada.
 * Regla editorial: un dato desconocido se deja en null o se omite; nunca se estima.
 */
const score = z.number().min(0).max(10).nullable();
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha AAAA-MM-DD');
const slug = z.string().regex(/^[a-z0-9-]+$/);
const assetId = z.string().regex(/^[a-z0-9-]+$/).max(120);

export const DATA_SCHEMAS: Record<EntryType, z.ZodType> = {
  news: z.object({ eventDate: z.string().optional() }).passthrough(),
  guide: z
    .object({
      difficulty: z.string().max(40).optional(),
      mission: z.object({ order: z.number().int().min(0), protagonist: z.string().max(60).optional() }).optional(),
    })
    .passthrough(),
  character: z.object({
    role: z.enum(['protagonista', 'secundario']),
    fullName: z.string().max(120).optional(),
    monogram: z.string().max(3).optional(),
    affiliation: z.string().max(120).optional(),
    revealed: z.string().max(120).optional(),
    portrait: assetId.optional(),
    portraitFocus: z.string().regex(/^\d{1,3}% \d{1,3}%$/, 'Formato «50% 20%»').optional(),
    gallery: z.array(assetId).max(60).optional(),
    relations: z
      .array(z.object({ slug, label: z.string().max(120), source: z.string().max(120).optional() }))
      .max(30)
      .optional(),
    facts: z.array(z.object({ text: z.string().max(300), source: z.string().max(80).optional() })).max(40).optional(),
    appearances: z.array(z.object({ label: z.string().max(120), date: z.string().max(10).optional() })).max(40).optional(),
  }),
  vehicle: z.object({
    manufacturer: z.string().max(80).nullable().optional(),
    vehicleType: z.enum(['car', 'motorcycle', 'boat', 'aircraft', 'utility', 'other']).optional(),
    edition: z.string().max(80).nullable().optional(),
    obtain: z.string().max(300).nullable().optional(),
    stats: z
      .object({ speed: score, acceleration: score, braking: score, traction: score, offroad: score })
      .nullable()
      .optional(),
    statsScale: z.string().max(120).nullable().optional(),
    statsConditions: z.string().max(300).nullable().optional(),
    officialCaption: z.string().max(200).nullable().optional(),
  }),
  secret: z.object({
    caseNumber: z.string().max(20).optional(),
    region: z.string().max(40).optional(),
    location: z.string().max(200).optional(),
    locationSlug: slug.optional(),
    discoveredAt: isoDate.optional(),
    evidence: z.array(z.string().max(300)).max(30).optional(),
  }),
  location: z.object({
    x: z.number().min(0).max(1).nullable(),
    y: z.number().min(0).max(1).nullable(),
    precision: z.enum(['exact', 'approximate', 'area', 'unknown']),
    grid: z
      .string()
      .regex(/^[1-9][A-M]$|^[A-M][1-9]$/, 'Cuadrícula oficial: columna 1-9 y fila A-M (p. ej. «G7»)')
      .optional(),
    mapLabel: z.string().max(120).optional(),
    region: z.string().max(40).optional(),
    note: z.string().max(400).optional(),
    evidence: z.enum(EVIDENCE_LEVELS).optional(),
    subcategory: z.string().max(80).optional(),
    anchor: slug.optional(),
    coordSource: z
      .union([
        z.object({ system: z.literal('poster-5775x7900'), px: z.tuple([z.number().min(0).max(5775), z.number().min(0).max(7900)]) }),
        z.object({ inheritedFrom: slug }),
      ])
      .optional(),
    points: z
      .array(z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1), label: z.string().max(80) }))
      .max(40)
      .optional(),
    reference: z.string().max(400).optional(),
    related: z.array(slug).max(30).optional(),
    characters: z.array(slug).max(20).optional(),
    reviewedAt: isoDate.optional(),
  }),
};

export const DATA_TEMPLATES: Record<EntryType, unknown> = {
  news: {},
  guide: {},
  character: { role: 'secundario', affiliation: '', portrait: '', gallery: [], relations: [], facts: [], appearances: [] },
  vehicle: {
    manufacturer: null,
    vehicleType: 'car',
    edition: null,
    obtain: null,
    stats: { speed: null, acceleration: null, braking: null, traction: null, offroad: null },
    statsScale: null,
    statsConditions: null,
    officialCaption: null,
  },
  secret: { caseNumber: 'EXP-000', region: '', location: '', discoveredAt: '', evidence: [] },
  location: { x: null, y: null, precision: 'unknown', mapLabel: '', region: '', note: '' },
};

export const DATA_HELP: Record<EntryType, string> = {
  news: 'Opcional. Las noticias no necesitan datos adicionales.',
  guide: 'Opcional. Para guías de misión: {"mission": {"order": 1, "protagonist": "Jason"}}.',
  character:
    'role: protagonista|secundario. portrait: id del registro de recursos; portraitFocus: «50% 20%». gallery: lista de ids. relations: [{slug, label, source}] — solo vínculos documentados. facts: [{text, source}]. appearances: [{label, date}].',
  vehicle:
    'Estadísticas de 0 a 10 SOLO si se han medido: speed, acceleration, braking, traction, offroad. Si no, null. Indica statsScale y statsConditions al medir. officialCaption: pie de foto oficial que lo identifica.',
  secret: 'caseNumber (EXP-000), region (slug), location (texto), locationSlug (lugar del mapa), discoveredAt (AAAA-MM-DD) y evidence: lista de pruebas.',
  location:
    'x e y normalizados 0–1 sobre el póster oficial (null si no se conoce). precision: exact|approximate|area|unknown. grid: cuadrícula oficial (p. ej. «G7»). mapLabel: rótulo impreso. evidence: official|visual|community|hypothesis|unverified (si falta, se deduce de la verificación). subcategory: tipo concreto. anchor: slug del barrio cuya posición se hereda (con precision «area»). coordSource: {system, px} o {inheritedFrom}. points: otras posiciones [{x, y, label}]. reference: qué dice la fuente. related / characters: slugs. reviewedAt: AAAA-MM-DD. Nunca inventes una posición.',
};

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);
const optionalDate = z
  .string()
  .trim()
  .regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Fecha AAAA-MM-DD')
  .optional()
  .transform((v) => v || undefined);

/** Procedencia de una fuente: URL, editor, fechas, evidencia y licencia. Los vacíos se descartan. */
export const SourceSchema = z.object({
  label: z.string().trim().min(2).max(200),
  url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === '' || /^https?:\/\//.test(v), 'URL no válida')
    .optional()
    .transform((v) => v || undefined),
  date: optionalDate,
  publisher: optionalText(120),
  accessed: optionalDate,
  license: optionalText(160),
  evidence: optionalText(400),
});
