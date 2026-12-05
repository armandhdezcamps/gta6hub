import { SRC, type SeedEntry } from './types';

/**
 * LOCALIZACIONES DEL MAPA OFICIAL DE LEÓNIDA
 *
 * Fuente única: el póster oficial del mapa publicado por Rockstar Games
 * (GTAVI_Artwork_Wallpapers/Leonida_Map_and_Cover_Art_Poster/Leonida_Map_Poster.jpg, 2805×3840).
 *
 * Método: cada punto es la posición del RÓTULO impreso en el mapa, leída sobre el póster y
 * normalizada (x = px / 2805, y = px / 3840). No son coordenadas de juego: por eso su precisión
 * es «aproximada» (lugares) o «zona general» (condados y regiones). La cuadrícula (p. ej. «G7»)
 * es la impresa en el propio póster: columnas 1–9, filas A–M.
 *
 * No se incluye nada que no esté rotulado. Las categorías de jugador (tiendas, gasolineras,
 * restaurantes, garajes, coleccionables, misiones, actividades) quedan vacías hasta que haya
 * datos verificados en el juego.
 */

const W = 2805;
const H = 3840;
/** Líneas de la cuadrícula impresa en el póster (medidas sobre el original). */
const COL_FIRST_LINE = 379.6;
const COL_STEP = 291.6;
const ROW_FIRST_LINE = 311.7;
const ROW_STEP = 292.1;
const ROWS = 'ABCDEFGHIJKLM';

export function gridFromNormalized(x: number, y: number) {
  const col = Math.min(9, Math.max(1, Math.floor((x * W - COL_FIRST_LINE) / COL_STEP) + 2));
  const row = Math.min(12, Math.max(0, Math.floor((y * H - ROW_FIRST_LINE) / ROW_STEP) + 1));
  return `${ROWS[row]}${col}`;
}

type Cat = 'regiones' | 'ciudades' | 'lugares-de-interes' | 'otros';
const PUBLISHED = '2026-12-04T10:00:00.000Z';

const KICKER: Record<Cat, string> = {
  regiones: 'Condado',
  ciudades: 'Localidad',
  'lugares-de-interes': 'Lugar de interés',
  otros: 'Isla o cayo',
};

function place(
  slug: string,
  label: string,
  category: Cat,
  x: number,
  y: number,
  opts: { title?: string; precision?: 'approximate' | 'area'; kicker?: string; excerpt?: string; body?: string; image?: string; note?: string } = {},
): SeedEntry {
  const grid = gridFromNormalized(x, y);
  const precision = opts.precision ?? (category === 'regiones' ? 'area' : 'approximate');
  const title = opts.title ?? label;
  return {
    type: 'location',
    slug,
    title,
    kicker: opts.kicker ?? KICKER[category],
    excerpt: opts.excerpt ?? `Rotulado como «${label}» en el mapa oficial de Leónida · cuadrícula ${grid}.`,
    category,
    verification: 'official',
    spoiler: 'none',
    publishedAt: PUBLISHED,
    imageAsset: opts.image,
    data: { x: +x.toFixed(4), y: +y.toFixed(4), precision, grid, mapLabel: label, note: opts.note },
    body:
      opts.body ??
      `«${label}» aparece rotulado en el mapa oficial de Leónida publicado por Rockstar Games, en la cuadrícula **${grid}**.

:::nota
**Precisión ${precision === 'area' ? 'de zona' : 'aproximada'}.** El marcador indica la posición del rótulo en el mapa oficial, no una coordenada medida en el juego. La sustituiremos por una coordenada exacta cuando la verifiquemos en partida.
:::`,
    sources: [{ ...SRC.officialMap, evidence: `Rótulo «${label}», cuadrícula ${grid} del póster oficial` }],
  };
}

/* ---------- Regiones presentadas por Rockstar («Only in Leonida») ---------- */
const REGION_SRC = [SRC.onlyInLeonida, SRC.officialMap];

function region(slug: string, label: string, x: number, y: number, image: string, extra: string, precision: 'approximate' | 'area' = 'area'): SeedEntry {
  const e = place(slug, label, 'regiones', x, y, { precision, kicker: 'Región', image });
  e.title = label === 'Mount Kalaga National Park' ? 'Mount Kalaga' : label;
  e.excerpt = `Región presentada por Rockstar en la web oficial. En el mapa oficial: cuadrícula ${e.data!.grid as string}.`;
  e.featured = true;
  e.body = `${extra}

En el mapa oficial de Leónida, el rótulo «${label}» está en la cuadrícula **${e.data!.grid as string}**.

:::nota
**${precision === 'area' ? 'Precisión de zona' : 'Precisión aproximada'}.** El marcador sitúa el rótulo del mapa oficial; los límites exactos de la región no están publicados.
:::

Más contexto en la [guía de regiones](/guias/regiones-de-leonida-guia-de-exploracion).`;
  e.sources = REGION_SRC.map((s) => ({ ...s }));
  return e;
}

export const LOCATIONS: SeedEntry[] = [
  region(
    'vice-city',
    'Vice City',
    0.6689,
    0.5204,
    'postcard-vice-city-landscape',
    'La gran ciudad de Leónida. Rockstar la presenta como «el lado más oscuro del lugar más soleado de Estados Unidos».',
    'approximate',
  ),
  region('port-gellhorn', 'Port Gellhorn', 0.3047, 0.3567, 'postcard-port-gellhorn-landscape', 'Una de las seis regiones presentadas por Rockstar en la web oficial.', 'approximate'),
  region('ambrosia', 'Ambrosia', 0.5551, 0.3567, 'postcard-ambrosia-landscape', 'Una de las seis regiones presentadas por Rockstar en la web oficial.', 'approximate'),
  region('grassrivers', 'Grassrivers', 0.4503, 0.6632, 'postcard-grassrivers-landscape', 'Una de las seis regiones presentadas por Rockstar en la web oficial.', 'approximate'),
  region(
    'mount-kalaga',
    'Mount Kalaga National Park',
    0.4973,
    0.2262,
    'postcard-mount-kalaga-landscape',
    'El parque nacional de Mount Kalaga es una de las seis regiones presentadas por Rockstar en la web oficial.',
  ),
  (() => {
    const e = region(
      'leonida-keys',
      'Leonida Keys',
      0.47,
      0.858,
      'postcard-leonida-keys-landscape',
      'Una de las seis regiones presentadas por Rockstar. Según la web oficial, Jason trabajó para traficantes en los Cayos y Brian Heder opera allí.',
    );
    e.verification = 'pending';
    e.data = { ...(e.data as object), note: 'El póster no rotula «Leonida Keys»: el punto señala el arco de cayos del sur, identificación de la redacción.' };
    e.excerpt = 'Región oficial. Su delimitación en el mapa está pendiente: el póster rotula los cayos uno a uno, no la región.';
    e.body = `Una de las seis regiones presentadas por Rockstar en la web oficial. Según sus fichas de personajes, Jason trabajó para traficantes en los Cayos y Brian Heder opera allí.

:::nota
**Ubicación pendiente de verificación.** El mapa oficial no rotula «Leonida Keys» como tal: nombra cayos concretos (Key Lento, Shoeless Keys, Maroon Key, Abismo Key, Permit Keys, Goose Key, Riquezas Keys…). El marcador señala ese arco de cayos del sur como identificación de la redacción, no como dato oficial.
:::`;
    return e;
  })(),

  /* ---------- Condados (rotulados en el mapa oficial) ---------- */
  place('lummox-county', 'Lummox County', 'regiones', 0.4977, 0.2003),
  place('kelly-county', 'Kelly County', 'regiones', 0.4234, 0.3954),
  place('leonard-county', 'Leonard County', 'regiones', 0.6998, 0.359),
  place('vice-dale-county', 'Vice-Dale County', 'regiones', 0.7213, 0.5735),
  place('mariana-county', 'Mariana County', 'regiones', 0.4113, 0.7303),

  /* ---------- Ciudades y localidades ---------- */
  place('bonanza', 'Bonanza', 'ciudades', 0.4808, 0.1414),
  place('moreau', 'Moreau', 'ciudades', 0.5153, 0.1656),
  place('grayson', 'Grayson', 'ciudades', 0.38, 0.2177),
  place('millport', 'Millport', 'ciudades', 0.659, 0.2298),
  place('draper-island', 'Draper Island', 'ciudades', 0.2455, 0.2995),
  place('frogswater', 'Frogswater', 'ciudades', 0.4436, 0.3433),
  place('gellhorn', 'Gellhorn', 'ciudades', 0.3517, 0.4471),
  place('emerald-springs', 'Emerald Springs', 'ciudades', 0.4593, 0.4202),
  place('belville', 'Belville', 'ciudades', 0.6577, 0.3957),
  place('waning-sands', 'Waning Sands', 'ciudades', 0.7392, 0.323),
  place('sabal-palms', 'Sabal Palms', 'ciudades', 0.7043, 0.3227),
  place('vinewood-beach', 'Vinewood Beach', 'ciudades', 0.7899, 0.3348),
  place('vice-beach', 'Vice Beach', 'ciudades', 0.8512, 0.4893),
  place('washington-beach', 'Washington Beach', 'ciudades', 0.8651, 0.4444),
  place('ocean-beach', 'Ocean Beach', 'ciudades', 0.862, 0.5224),
  place('decor-district', 'Decor District', 'ciudades', 0.7254, 0.4333),
  place('stockyard', 'Stockyard', 'ciudades', 0.7235, 0.4497),
  place('la-perle', 'La Perle', 'ciudades', 0.6796, 0.4644),
  place('bayside', 'Bayside', 'ciudades', 0.7186, 0.4723),
  place('rockridge', 'Rockridge', 'ciudades', 0.6528, 0.4975),
  place('crosstown', 'Crosstown', 'ciudades', 0.698, 0.4962),
  place('balsero', 'Balsero', 'ciudades', 0.586, 0.4998),
  place('little-cuba', 'Little Cuba', 'ciudades', 0.6604, 0.5329),
  place('downtown', 'Downtown', 'ciudades', 0.7016, 0.5345),
  place('salton', 'Salton', 'ciudades', 0.6214, 0.5404),
  place('port-vice-city', 'Port Vice City', 'ciudades', 0.8055, 0.5561),
  place('tequesta', 'Tequesta', 'ciudades', 0.6734, 0.5954),
  place('bluegrass', 'Bluegrass', 'ciudades', 0.5609, 0.6327),
  place('peacock-bay', 'Peacock Bay', 'ciudades', 0.6644, 0.6396),
  place('southside', 'Southside', 'ciudades', 0.6241, 0.6497),
  place('peacock-estates', 'Peacock Estates', 'ciudades', 0.6599, 0.6599),
  place('hamlet', 'Hamlet', 'ciudades', 0.56, 0.6857),
  place('capri', 'Capri', 'ciudades', 0.2872, 0.5277),
  place('big-pine', 'Big Pine', 'ciudades', 0.3934, 0.6226),
  place('watson-bay', 'Watson Bay', 'ciudades', 0.4315, 0.7041),
  place('pelican-valley', 'Pelican Valley', 'ciudades', 0.5215, 0.7326),
  place('southwind', 'Southwind', 'ciudades', 0.3271, 0.8546),
  place('key-lento', 'Key Lento', 'ciudades', 0.5681, 0.8327),

  /* ---------- Lugares de interés ---------- */
  place('vcia', 'VCIA — Vice City International Airport', 'lugares-de-interes', 0.5654, 0.5699, { title: 'Vice City International Airport (VCIA)' }),
  place('mile-zero-air-station', 'Mile Zero Air Station', 'lugares-de-interes', 0.276, 0.87),
  place('henry-j-edwards-airport', 'Henry J Edwards Airport', 'lugares-de-interes', 0.3638, 0.6579),
  place('wild-hog-airfield', 'Wild Hog Airfield', 'lugares-de-interes', 0.2657, 0.3764),
  place('lake-leonida', 'Lake Leonida', 'lugares-de-interes', 0.6048, 0.3132),
  place('richard-barebone-state-park', 'Richard Barebone State Park', 'lugares-de-interes', 0.7155, 0.2651),
  place('mount-hailes-country-club', 'Mount Hailes Country Club', 'lugares-de-interes', 0.664, 0.273),
  place('tallaloko-lakeside-resort', 'Tallaloko Lakeside Resort', 'lugares-de-interes', 0.6035, 0.1833),
  place('macalister-gold-mine', 'MacAlister Gold Mine', 'lugares-de-interes', 0.47, 0.1689),
  place('father-scrumpys-red-apple-orchard', "Father Scrumpy's Red Apple Orchard", 'lugares-de-interes', 0.3481, 0.2903),
  place('manifest-canyon', 'Manifest Canyon', 'lugares-de-interes', 0.3889, 0.2946),
  place('thrillbilly-mud-club', 'Thrillbilly Mud Club', 'lugares-de-interes', 0.4799, 0.3135),
  place('ambrosia-raceway-park', 'Ambrosia Raceway Park', 'lugares-de-interes', 0.5421, 0.3057),
  place('ambrosia-rodeo-association', 'Ambrosia Rodeo Association', 'lugares-de-interes', 0.5287, 0.3302),
  place('howe-dairy', 'Howe Dairy', 'lugares-de-interes', 0.4422, 0.3764),
  place('tuckers-citrus-farms', "Tucker's Citrus Farms", 'lugares-de-interes', 0.4736, 0.3823),
  place('evergreen-mall-of-waning-sands', 'Evergreen Mall of Waning Sands', 'lugares-de-interes', 0.72, 0.3446),
  place('chateau-cellerica', 'Chateau Cellerica', 'lugares-de-interes', 0.6326, 0.3803),
  place('leaf-links', 'Leaf Links', 'lugares-de-interes', 0.7746, 0.4176),
  place('gellhorn-raceway', 'Gellhorn Raceway', 'lugares-de-interes', 0.2993, 0.435),
  place('leonida-state-prison', 'Leonida State Prison', 'lugares-de-interes', 0.4019, 0.4605),
  place('buckskin-swamp', 'Buckskin Swamp', 'lugares-de-interes', 0.4799, 0.4729),
  place('fleeca-field', 'Fleeca Field', 'lugares-de-interes', 0.6357, 0.4877),
  place('sahara-arena', 'Sahara Arena', 'lugares-de-interes', 0.7213, 0.5155),
  place('tisha-wocka-flea-market', 'Tisha-Wocka Flea Market', 'lugares-de-interes', 0.5537, 0.5011),
  place('salton-memorial-island', 'Salton Memorial Island', 'lugares-de-interes', 0.7827, 0.4975),
  place('breakwater-quarry', 'Breakwater Quarry', 'lugares-de-interes', 0.4328, 0.583),
  place('sahara-network-data-center', 'Sahara Network Data Center', 'lugares-de-interes', 0.4601, 0.6206),
  place('paradise-rv-park', 'Paradise RV Park', 'lugares-de-interes', 0.4714, 0.6795),
  place('hamlet-correctional-institution', 'Hamlet Correctional Institution', 'lugares-de-interes', 0.5506, 0.6727),
  place('boone-speedway', 'Boone Speedway', 'lugares-de-interes', 0.5483, 0.6982),
  place('th-power-station', 'T.H. Power Station', 'lugares-de-interes', 0.6294, 0.7116),
  place('tequesta-retreat', 'Tequesta Retreat', 'lugares-de-interes', 0.7285, 0.5924),
  place('vice-city-oceanarium', 'Vice City Oceanarium', 'lugares-de-interes', 0.7374, 0.6134),
  place('courtland-park', 'Courtland Park', 'lugares-de-interes', 0.7151, 0.6281),

  /* ---------- Islas y cayos ---------- */
  place('hyde-island', 'Hyde Island', 'otros', 0.5743, 0.1149),
  place('saint-attaway-islands', 'Saint Attaway Islands', 'otros', 0.5287, 0.1309),
  place('frampton-islands', 'Frampton Islands', 'otros', 0.6438, 0.1463),
  place('featherstone-islands', 'Featherstone Islands', 'otros', 0.38, 0.1565),
  place('zephyr-islands', 'Zephyr Islands', 'otros', 0.2491, 0.2546),
  place('little-hardin-island', 'Little Hardin Island', 'otros', 0.7751, 0.2481),
  place('wild-hog-point', 'Wild Hog Point', 'otros', 0.2455, 0.3888),
  place('sandbars', 'Sandbars', 'otros', 0.1416, 0.4049),
  place('crude-islands', 'Crude Islands', 'otros', 0.1882, 0.4369),
  place('washington-island', 'Washington Island', 'otros', 0.8302, 0.4333),
  place('penmarch-isle', 'Penmarch Isle', 'otros', 0.7988, 0.4425),
  place('oldby-island', 'Oldby Island', 'otros', 0.8365, 0.4576),
  place('rialto-islands', 'Rialto Islands', 'otros', 0.7666, 0.4674),
  place('casanova-island', 'Casanova Island', 'otros', 0.7962, 0.4733),
  place('catalan-island', 'Catalan Island', 'otros', 0.7477, 0.4815),
  place('vespucci-island', 'Vespucci Island', 'otros', 0.7746, 0.4864),
  place('starfish-island', 'Starfish Island', 'otros', 0.7858, 0.5139),
  place('waxman-island', 'Waxman Island', 'otros', 0.7711, 0.5329),
  place('belpoint', 'Belpoint', 'otros', 0.1748, 0.5489),
  place('dalton-island', 'Dalton Island', 'otros', 0.8651, 0.5951),
  place('gloriana-key', 'Gloriana Key', 'otros', 0.7971, 0.6255),
  place('catalan-key', 'Catalan Key', 'otros', 0.7289, 0.6422),
  place('bobcat-key', 'Bobcat Key', 'otros', 0.328, 0.6419),
  place('corsair-key', 'Corsair Key', 'otros', 0.676, 0.7384),
  place('shoeless-keys', 'Shoeless Keys', 'otros', 0.6048, 0.7581),
  place('riquezas-keys', 'Riquezas Keys', 'otros', 0.2178, 0.8301),
  place('permit-keys', 'Permit Keys', 'otros', 0.3638, 0.8438),
  place('goose-key', 'Goose Key', 'otros', 0.2778, 0.8468),
  place('maroon-key', 'Maroon Key', 'otros', 0.4498, 0.8602),
  place('abismo-key', 'Abismo Key', 'otros', 0.4498, 0.8929),
];
