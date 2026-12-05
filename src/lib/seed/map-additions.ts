import type { Evidence } from '../types';
import { gridFromNormalized, LOCATIONS } from './locations';
import { SRC, type SeedCategory, type SeedEntry } from './types';

/**
 * AMPLIACIÓN DEL MAPA DE LEÓNIDA (5.0)
 *
 * Se siembra de forma ADITIVA (ver `ensureMapAdditions` en ./index.ts): solo inserta lo que no
 * existe y nunca sobrescribe entradas editadas desde el panel. No cambia SEED_VERSION.
 *
 * Dos procedencias, ambas oficiales (nivel 1, «Confirmado oficialmente»):
 *
 * 1. PÓSTER OFICIAL, versión imprimible (Leonida_Map_Poster_Printable.jpg, 5775 × 7900 px).
 *    Revisión sistemática por cuadrantes con retícula de 200 px. Cada punto es el centro del
 *    rótulo o del escudo de carretera, en píxeles del imprimible (se conservan en coordSource)
 *    y normalizado: x = px / 5775, y = px / 7900. Precisión «aproximada» (rótulo, no coordenada
 *    de juego) o «zona» (subdivisiones de condado).
 *
 * 2. WEB OFICIAL DE GTA VI (consultada el 2026-12-05): ediciones, complementos, GTA+,
 *    «Cosas de Leónida» y galería del lanzamiento. Rockstar nombra el lugar, pero casi nunca
 *    su posición. Por eso:
 *      - si la fuente nombra el barrio o la zona, el marcador hereda la posición del rótulo de
 *        ese barrio (precisión «zona», `anchor` y `coordSource.inheritedFrom`);
 *      - si no la nombra, el lugar queda documentado «sin posición» (x = y = null) y aparece en
 *        la lista del mapa, no sobre él.
 *
 * Fuera a propósito:
 *  - mapas y bases de datos de la comunidad: su licencia no se ha podido comprobar en origen;
 *  - lugares que solo citan webs de terceros (sin fuente primaria);
 *  - fusiones no documentadas: p. ej. la «Penitenciaría de Leónida» de la web oficial y la
 *    «Leonida State Prison» del póster quedan separadas porque Rockstar no dice que sean el mismo sitio.
 */

export const MAP_ADDITIONS_VERSION = '5.0-1';

const REVIEWED = '2026-12-05';
const PUBLISHED = '2026-12-05T10:00:00.000Z';
const PW = 5775;
const PH = 7900;

/* ---------- Fuentes nuevas (consultadas hoy) ---------- */
const OFFICIAL = { publisher: 'Rockstar Games', accessed: REVIEWED } as const;
const S = {
  map: { ...SRC.officialMap, accessed: REVIEWED },
  editions: { label: 'Web oficial de GTA VI — Ediciones (contenido de la Ultimate Edition)', url: 'https://www.rockstargames.com/VI/editions/ultimate-edition', ...OFFICIAL },
  vintage: { label: 'Web oficial de GTA VI — Pack Vintage Vice City', url: 'https://www.rockstargames.com/VI/add-ons/vintage-vice-city', ...OFFICIAL },
  gtaPlus: { label: 'Web oficial de GTA VI — Ventajas de GTA+', url: 'https://www.rockstargames.com/VI/gta-plus', ...OFFICIAL },
  leonida: { label: 'Web oficial de GTA VI — «Cosas de Leónida» (personajes y regiones)', url: 'https://www.rockstargames.com/VI/only-in-leonida', ...OFFICIAL },
  gallery: { label: 'Web oficial de GTA VI — Galería del lanzamiento', url: 'https://www.rockstargames.com/VI/launch-gallery', ...OFFICIAL },
};

/* ---------- Categorías nuevas o con descripción actualizada ---------- */
export const MAP_CATEGORIES: SeedCategory[] = [
  { type: 'location', slug: 'aguas', name: 'Mar, bahías, ríos y lagos', description: 'Masas de agua rotuladas en el mapa oficial.' },
  { type: 'location', slug: 'carreteras', name: 'Carreteras', description: 'Interestatales, rutas federales, estatales y comarcales señalizadas en el mapa oficial, y calles citadas por Rockstar.' },
  { type: 'location', slug: 'ocio', name: 'Bares, clubes y hoteles', description: 'Locales de ocio y alojamientos que Rockstar nombra en su material oficial.' },
  { type: 'location', slug: 'lugares-de-personajes', name: 'Lugares de los personajes', description: 'Casas, negocios y sitios ligados a los personajes según la web oficial.' },
];

/**
 * Descripciones de categorías existentes que dejan de decir «verificados en el juego», porque
 * ahora incluyen lugares confirmados por Rockstar. Solo se cambian si siguen con el texto
 * sembrado original (si se editaron en el panel, no se tocan).
 */
export const MAP_CATEGORY_DESCRIPTIONS: { slug: string; from: string; to: string }[] = [
  { slug: 'tiendas', from: 'Comercios verificados en el juego.', to: 'Comercios con nombre confirmado por Rockstar o comprobados en el juego.' },
  { slug: 'garajes', from: 'Garajes y talleres verificados en el juego.', to: 'Garajes y talleres confirmados por Rockstar o comprobados en el juego.' },
  { slug: 'actividades', from: 'Actividades opcionales verificadas en el juego.', to: 'Actividades confirmadas por Rockstar o comprobadas en el juego.' },
  { slug: 'lugares-de-interes', from: 'Aeropuertos, parques, recintos y otros lugares rotulados.', to: 'Aeropuertos, parques, recintos, industria y servicios rotulados en el mapa o nombrados por Rockstar.' },
];

/**
 * Datos que se AÑADEN a entradas existentes solo si les falta la clave (json_set condicionado).
 * Región documentada por el texto oficial de Vice City en «Cosas de Leónida».
 */
export const MAP_PATCHES: { slug: string; key: 'region'; value: string; why: string }[] = [
  { slug: 'ocean-beach', key: 'region', value: 'vice-city', why: 'La web oficial cita Ocean Beach en la ficha de Vice City.' },
  { slug: 'little-cuba', key: 'region', value: 'vice-city', why: 'La web oficial cita Little Cuba en la ficha de Vice City.' },
  { slug: 'tisha-wocka-flea-market', key: 'region', value: 'vice-city', why: 'La web oficial cita el mercadillo de Tisha-Wocka en la ficha de Vice City.' },
  { slug: 'port-vice-city', key: 'region', value: 'vice-city', why: 'La web oficial cita el puerto de VC en la ficha de Vice City.' },
];

/* ---------- Ayudantes ---------- */
type Cat = 'regiones' | 'ciudades' | 'lugares-de-interes' | 'aguas' | 'carreteras' | 'tiendas' | 'garajes' | 'actividades' | 'ocio' | 'lugares-de-personajes';

const r4 = (n: number) => +n.toFixed(4);

function precisionNote(kind: 'label' | 'area' | 'shield') {
  if (kind === 'area')
    return `:::nota
**Precisión de zona.** El marcador señala el rótulo de la zona en el mapa oficial: indica dónde está el área, no un punto medido en el juego.
:::`;
  if (kind === 'shield')
    return `:::nota
**Precisión aproximada.** Cada marcador es un escudo de carretera impreso en el mapa oficial, no el trazado completo ni una coordenada de juego.
:::`;
  return `:::nota
**Precisión aproximada.** El marcador indica la posición del rótulo en el mapa oficial, no una coordenada medida en el juego.
:::`;
}

interface PosterOpts {
  title?: string;
  kicker?: string;
  subcategory: string;
  precision?: 'approximate' | 'area';
  excerpt?: string;
  extra?: string;
  region?: string;
  related?: string[];
  /** Otras posiciones del mismo elemento, en píxeles del póster imprimible. */
  more?: [number, number, string?][];
  sources?: SeedEntry['sources'];
  reference?: string;
}

function poster(slug: string, label: string, category: Cat, px: number, py: number, o: PosterOpts): SeedEntry {
  const x = r4(px / PW);
  const y = r4(py / PH);
  const grid = gridFromNormalized(x, y);
  const precision = o.precision ?? 'approximate';
  const title = o.title ?? label;
  const points = o.more?.map(([qx, qy, name]) => {
    const g = gridFromNormalized(qx / PW, qy / PH);
    return { x: r4(qx / PW), y: r4(qy / PH), label: name ? `${name} · ${g}` : `Escudo · ${g}` };
  });
  const isRoad = category === 'carreteras';
  return {
    type: 'location',
    slug,
    title,
    kicker: o.kicker ?? o.subcategory,
    excerpt: o.excerpt ?? `Rotulado como «${label}» en el mapa oficial de Leónida · cuadrícula ${grid}.`,
    category,
    verification: 'official',
    spoiler: 'none',
    publishedAt: PUBLISHED,
    data: {
      x,
      y,
      precision,
      grid,
      mapLabel: label,
      subcategory: o.subcategory,
      evidence: 'official' satisfies Evidence,
      region: o.region,
      related: o.related,
      points,
      coordSource: { system: 'poster-5775x7900', px: [px, py] },
      reference: o.reference ?? `Mapa oficial, cuadrícula ${grid}: ${isRoad ? 'escudo' : 'rótulo'} «${label}».`,
      reviewedAt: REVIEWED,
    },
    body: `${o.extra ? `${o.extra}\n\n` : ''}${
      isRoad
        ? `Aparece señalizada en el mapa oficial de Leónida publicado por Rockstar Games${points?.length ? `: ${points.length + 1} escudos, el primero en la cuadrícula **${grid}**` : `, en la cuadrícula **${grid}**`}.`
        : `«${label}» aparece rotulado en el mapa oficial de Leónida publicado por Rockstar Games, en la cuadrícula **${grid}**.`
    }

${precisionNote(isRoad ? 'shield' : precision === 'area' ? 'area' : 'label')}`,
    sources: o.sources ?? [{ ...S.map, evidence: `${isRoad ? 'Escudo' : 'Rótulo'} «${label}», cuadrícula ${grid} del póster oficial (imprimible, píxel ${px} × ${py})` }],
  };
}

/** Posición de un lugar ya sembrado (para heredar la de su barrio o zona). */
function anchorOf(slug: string, pool: SeedEntry[]) {
  const e = pool.find((l) => l.slug === slug);
  const d = e?.data as { x?: number; y?: number; grid?: string } | undefined;
  if (!e || typeof d?.x !== 'number' || typeof d?.y !== 'number') throw new Error(`[seed] Ancla de mapa desconocida: ${slug}`);
  return { x: d.x, y: d.y, grid: d.grid ?? gridFromNormalized(d.x, d.y), title: e.title };
}

interface DocOpts {
  subcategory: string;
  kicker?: string;
  excerpt: string;
  body: string;
  sources: NonNullable<SeedEntry['sources']>;
  reference: string;
  region?: string;
  /** Barrio o zona que nombra la fuente: el marcador hereda su posición. */
  anchor?: string;
  related?: string[];
  characters?: string[];
  imageAsset?: string;
}

/* ---------- 1. Póster oficial ---------- */
const WATER: SeedEntry[] = [
  poster('okchiloha-bay', 'Okchiloha Bay', 'aguas', 2521, 1024, { subcategory: 'Bahía' }),
  poster('partridge-bay', 'Partridge Bay', 'aguas', 3644, 925, { subcategory: 'Bahía' }),
  poster('moreau-river', 'Moreau River', 'aguas', 3240, 1151, { subcategory: 'Río', related: ['moreau'] }),
  poster('lake-tallaloko', 'Lake Tallaloko', 'aguas', 3644, 1617, { subcategory: 'Lago', related: ['tallaloko-lakeside-resort'] }),
  poster('san-malo-bay', 'San Malo Bay', 'aguas', 1916, 1693, { subcategory: 'Bahía' }),
  poster('millport-basin', 'Millport Basin', 'aguas', 4276, 1794, { subcategory: 'Cuenca', related: ['millport'] }),
  poster('atlantic-ocean', 'Atlantic Ocean', 'aguas', 5101, 2514, { subcategory: 'Océano', title: 'Atlantic Ocean (océano Atlántico)' }),
  poster('draper-bay', 'Draper Bay', 'aguas', 1463, 2719, { subcategory: 'Bahía', related: ['draper-island'] }),
  poster('borrachero-sound', 'Borrachero Sound', 'aguas', 1307, 3239, { subcategory: 'Brazo de mar' }),
  poster('emerald-river', 'Emerald River', 'aguas', 2594, 3489, { subcategory: 'Río', related: ['emerald-springs'] }),
  poster('burial-creek', 'Burial Creek', 'aguas', 2067, 3724, { subcategory: 'Arroyo' }),
  poster('tortoise-lake', 'Tortoise Lake', 'aguas', 1807, 4111, { subcategory: 'Lago' }),
  poster('three-toe-lake', 'Three Toe Lake', 'aguas', 2767, 4388, { subcategory: 'Lago' }),
  poster('nehrling-river', 'Nehrling River', 'aguas', 2198, 4374, { subcategory: 'Río' }),
  poster('capri-sound', 'Capri Sound', 'aguas', 1254, 4000, { subcategory: 'Brazo de mar', related: ['capri'] }),
  poster('bobcat-bight', 'Bobcat Bight', 'aguas', 1602, 4677, { subcategory: 'Ensenada' }),
  poster('catalan-bay', 'Catalan Bay', 'aguas', 4797, 4562, { subcategory: 'Bahía', related: ['catalan-island', 'dalton-island'] }),
  poster('tola-bay', 'Tola Bay', 'aguas', 1989, 4968, { subcategory: 'Bahía' }),
  poster('pelican-river', 'Pelican River', 'aguas', 2699, 5500, { subcategory: 'Río', related: ['pelican-valley'] }),
  poster('gullet-marsh', 'Gullet Marsh', 'aguas', 2880, 5631, { subcategory: 'Marisma' }),
  poster('peregrine-bay', 'Peregrine Bay', 'aguas', 3705, 5813, { subcategory: 'Bahía' }),
  poster('gulf-of-leonida', 'Gulf Of Leonida', 'aguas', 750, 5047, { subcategory: 'Golfo', title: 'Gulf of Leonida (golfo de Leónida)' }),
  poster('leonida-bay', 'Leonida Bay', 'aguas', 2172, 6006, { subcategory: 'Bahía' }),
  poster('wetman-bay', 'Wetman Bay', 'aguas', 2629, 5938, { subcategory: 'Bahía' }),
  poster('cottonmouth-lake', 'Cottonmouth Lake', 'aguas', 2943, 6055, { subcategory: 'Lago' }),
  poster('gambit-bay', 'Gambit Bay', 'aguas', 3243, 6213, {
    subcategory: 'Bahía',
    extra:
      'Rockstar la cita como zona de pesca: la descripción del barco Shitzu Squalo (Ultimate Edition) la llama «bahía de Gambito» y dice que es perfecta para echar la caña.',
    sources: [
      { ...S.map, evidence: 'Rótulo «Gambit Bay» del póster oficial (imprimible, píxel 3243 × 6213)' },
      { ...S.editions, evidence: 'Ficha «Shitzu Squalo»: la bahía de Gambito, lugar de pesca' },
    ],
    related: ['pesca-en-gambit-bay'],
  }),
  poster('leonida-straits', 'Leonida Straits', 'aguas', 1730, 7406, { subcategory: 'Estrecho' }),
];

const ZONES: SeedEntry[] = [
  ['east-lummox-county', 'East Lummox County', 3679, 1402, 'lummox-county'],
  ['south-west-lummox-county', 'South West Lummox County', 2219, 1897, 'lummox-county'],
  ['north-leonard-county', 'North Leonard County', 3451, 1996, 'leonard-county'],
  ['north-kelly-county', 'North Kelly County', 2839, 2213, 'kelly-county'],
  ['south-leonard-county', 'South Leonard County', 3503, 3421, 'leonard-county'],
  ['south-kelly-county', 'South Kelly County', 2276, 3991, 'kelly-county'],
  ['west-vice-dale-county', 'West Vice-Dale County', 2631, 4231, 'vice-dale-county'],
  ['south-vice-dale', 'South Vice-Dale', 3566, 5351, 'vice-dale-county'],
].map(([slug, label, px, py, parent]) =>
  poster(slug as string, label as string, 'regiones', px as number, py as number, {
    subcategory: 'Zona del condado',
    precision: 'area',
    related: [parent as string],
    excerpt: `Subdivisión de condado rotulada como «${label}» en el mapa oficial de Leónida.`,
  }),
);

function road(slug: string, title: string, shield: string, subcategory: string, pts: [number, number, string?][], extra?: string) {
  const [first, ...more] = pts;
  return poster(slug, shield, 'carreteras', first[0], first[1], {
    title,
    subcategory,
    kicker: 'Carretera',
    more,
    excerpt: `${subcategory} señalizada con ${pts.length === 1 ? 'un escudo' : `${pts.length} escudos`} en el mapa oficial de Leónida.`,
    extra,
  });
}

const ROADS: SeedEntry[] = [
  road('interstate-97', 'Interstate 97', 'Interstate 97', 'Interestatal', [[4161, 2301], [4317, 2993]]),
  road('interstate-297', 'Interstate 297', 'Interstate 297', 'Interestatal', [[2412, 2152], [3277, 2105]], 'El póster la usa como ejemplo de escudo interestatal en su leyenda.'),
  road('interstate-397', 'Interstate 397', 'Interstate 397', 'Interestatal', [[4046, 4401]]),
  road('interstate-404', 'Interstate 404', 'Interstate 404', 'Interestatal', [[1895, 2993], [1900, 3897], [2891, 4122]]),
  road('us-route-35', 'U.S. Route 35', 'U.S. Route 35', 'Ruta federal', [[3214, 2324], [3176, 3119], [3553, 5224]], 'El póster la usa como ejemplo de ruta federal en su leyenda.'),
  road('us-route-82', 'U.S. Route 82', 'U.S. Route 82', 'Ruta federal', [[2318, 4804]]),
  road('us-route-183', 'U.S. Route 183', 'U.S. Route 183', 'Ruta federal', [[2433, 3550], [1825, 4224]]),
  road('us-route-628', 'U.S. Route 628', 'U.S. Route 628', 'Ruta federal', [[3384, 1335], [2399, 1769]]),
  road(
    'state-route-1a',
    'State Route 1A',
    'State Route 1A',
    'Ruta estatal',
    [[4001, 5451], [2187, 6880], [3595, 6143, 'Escudo de peaje (Toll)']],
    'Recorre los cayos. Cerca de Corsair Key el escudo lleva la marca «Toll», que la leyenda del póster asigna a los tramos de peaje.',
  ),
  road('county-route-62', 'County Route 62', 'County Route 62', 'Ruta comarcal', [[2044, 3260], [3395, 3210]], 'Su escudo, como el de la leyenda del póster, lleva impreso «Dale County».'),
];

const POSTER_PLACES: SeedEntry[] = [
  poster('allied-crystal', 'Allied Crystal', 'lugares-de-interes', 3167, 2947, {
    subcategory: 'Refinería de azúcar',
    kicker: 'Industria',
    region: 'ambrosia',
    related: ['ambrosia'],
    excerpt: 'Refinería de azúcar de Ambrosia. Según Rockstar, es quien da trabajo en la región.',
    extra:
      'La web oficial presenta Ambrosia como el corazón industrial de Leónida y señala la refinería de azúcar Allied Crystal como la gran fuente de empleo de la zona.',
    sources: [
      { ...S.map, evidence: 'Rótulo «Allied Crystal» del póster oficial (imprimible, píxel 3167 × 2947)' },
      { ...S.leonida, evidence: 'Ficha de Ambrosia: «la refinería de azúcar Allied Crystal»' },
    ],
    reference: 'Mapa oficial (rótulo) y web oficial, ficha de Ambrosia (refinería de azúcar).',
  }),
  poster('flam', 'FLAM', 'lugares-de-interes', 4147, 3983, {
    subcategory: 'Rótulo sin descripción',
    kicker: 'Lugar de interés',
    excerpt: 'Rotulado «FLAM» en el mapa oficial de Leónida. Rockstar no ha explicado qué es.',
  }),
  poster('cellerica', 'Cellerica', 'ciudades', 3767, 3218, { subcategory: 'Localidad', kicker: 'Localidad', related: ['chateau-cellerica'] }),
];

const POSTER_ENTRIES = [...WATER, ...ZONES, ...ROADS, ...POSTER_PLACES];

/* ---------- 2. Web oficial ---------- */
const ANCHOR_POOL = [...LOCATIONS, ...POSTER_ENTRIES];

function documented(slug: string, title: string, category: Cat, o: DocOpts): SeedEntry {
  const a = o.anchor ? anchorOf(o.anchor, ANCHOR_POOL) : null;
  const position = a
    ? `:::nota
**Posición de zona.** Rockstar sitúa este lugar en ${a.title}, pero no publica su dirección. El marcador usa la posición del rótulo de ${a.title} en el mapa oficial; la cambiaremos por una coordenada medida cuando la comprobemos en partida.
:::`
    : `:::nota
**Sin posición.** Rockstar lo nombra, pero no dice dónde está. Por eso aparece en la lista del mapa y no sobre él. No lo situamos por suposición.
:::`;
  return {
    type: 'location',
    slug,
    title,
    kicker: o.kicker ?? o.subcategory,
    excerpt: o.excerpt,
    category,
    verification: 'official',
    spoiler: 'none',
    publishedAt: PUBLISHED,
    imageAsset: o.imageAsset,
    data: {
      x: a ? a.x : null,
      y: a ? a.y : null,
      precision: a ? 'area' : 'unknown',
      grid: a?.grid,
      subcategory: o.subcategory,
      evidence: 'official' satisfies Evidence,
      region: o.region,
      anchor: o.anchor,
      coordSource: o.anchor ? { inheritedFrom: o.anchor } : undefined,
      related: [...(o.anchor ? [o.anchor] : []), ...(o.related ?? [])],
      characters: o.characters,
      reference: o.reference,
      reviewedAt: REVIEWED,
    },
    body: `${o.body}\n\n${position}`,
    sources: o.sources,
  };
}

const OFFICIAL_PLACES: SeedEntry[] = [
  /* Tiendas */
  documented('stock-305', 'Stock 305', 'tiendas', {
    subcategory: 'Tienda de ropa',
    anchor: 'stockyard',
    excerpt: 'Tienda de moda urbana en Stockyard con prendas exclusivas. Solo abre con la Ultimate Edition.',
    body: 'Rockstar describe Stock 305 como la referencia de la moda urbana en **Stockyard**, con prendas exclusivas para Jason y Lucía. Forma parte del contenido de la **Ultimate Edition**: el establecimiento solo abre con esa edición.',
    sources: [{ ...S.editions, evidence: 'Ficha «Tienda de ropa Stock 305»: la sitúa en Stockyard' }],
    reference: 'Web oficial, Ediciones: ficha «Tienda de ropa Stock 305» (Stockyard).',
  }),
  documented('electric-fang-tattoo', 'Electric Fang Tattoo', 'tiendas', {
    subcategory: 'Estudio de tatuajes',
    anchor: 'stockyard',
    excerpt: 'Estudio de tatuajes de Stockyard con más de 50 diseños del colectivo FAILE. Solo abre con la Ultimate Edition.',
    body: 'Según Rockstar, es el estudio de tatuajes más emblemático de **Stockyard**. Ofrece más de 50 diseños exclusivos firmados por el colectivo artístico **FAILE**. Forma parte de la **Ultimate Edition**: solo abre con esa edición.',
    sources: [{ ...S.editions, evidence: 'Ficha «Estudio Electric Fang Tattoo»: la sitúa en Stockyard' }],
    reference: 'Web oficial, Ediciones: ficha «Estudio Electric Fang Tattoo» (Stockyard).',
  }),
  documented('saras-unisex', "Peluquería unisex Sara's", 'tiendas', {
    subcategory: 'Peluquería',
    excerpt: 'Peluquería con barbería para Jason y maquillaje y manicura para Lucía. Solo abre con la Ultimate Edition.',
    body: "Rockstar presenta Sara's como una peluquería unisex con estilos especiales: barbería para Jason y maquillaje y manicura para Lucía. Forma parte de la **Ultimate Edition**: solo abre con esa edición.",
    sources: [{ ...S.editions, evidence: "Ficha «Peluquería unisex Sara's»" }],
    reference: "Web oficial, Ediciones: ficha «Peluquería unisex Sara's». No indica su ubicación.",
  }),

  /* Garajes y talleres */
  documented('rideout-customs', 'Rideout Customs', 'garajes', {
    subcategory: 'Taller de personalización',
    excerpt: 'Taller de personalización con interiores, llantas y modificaciones de estilo donk. Incluido en la Ultimate Edition.',
    body: 'Rockstar lo describe como un taller que convierte coches de serie en piezas únicas: interiores detallados, llantas y modificaciones al estilo **donk**. Forma parte de la **Ultimate Edition**.',
    sources: [{ ...S.editions, evidence: 'Ficha «Taller Rideout Customs»' }],
    reference: 'Web oficial, Ediciones: ficha «Taller Rideout Customs». No indica su ubicación.',
  }),
  documented('one-eyed-willies', "One-Eyed Willie's", 'garajes', {
    subcategory: 'Taller todoterreno',
    anchor: 'lake-leonida',
    excerpt: 'Taller del lago Leónida especializado en todoterrenos y pintura a mano. Solo abre con la Ultimate Edition.',
    body: 'Rockstar sitúa este taller en el **lago Leónida**. Está especializado en modificaciones para vehículos todoterreno y en pintura artística a mano. Forma parte de la **Ultimate Edition**: solo abre con esa edición.',
    sources: [{ ...S.editions, evidence: "Ficha «Taller One-Eyed Willie's»: lo sitúa en el lago Leónida" }],
    reference: "Web oficial, Ediciones: ficha «Taller One-Eyed Willie's» (lago Leónida).",
  }),
  documented('garaje-paradise', 'Garaje Paradise', 'garajes', {
    subcategory: 'Garaje',
    anchor: 'watson-bay',
    excerpt: 'Garaje de Watson Bay con armero y depósito para mercancía robada. Incluido en la Ultimate Edition.',
    body: 'Rockstar lo presenta como el garaje **Paradise de Watson Bay**, con armero y un depósito donde guardar mercancía robada antes de llevarla al perista. Se incluye en la **Ultimate Edition**, junto al Vapid Dominator Buggy del 67.',
    sources: [{ ...S.editions, evidence: 'Ficha «Vapid Dominator Buggy del 67»: el garaje Paradise de Watson Bay' }],
    reference: 'Web oficial, Ediciones: ficha «Vapid Dominator Buggy del 67» (garaje Paradise, Watson Bay).',
  }),
  documented('garaje-shore-court', 'Garaje de Shore Court', 'garajes', {
    subcategory: 'Garaje personal',
    anchor: 'ocean-beach',
    region: 'vice-city',
    related: ['shore-drive'],
    excerpt: 'Garaje personal a un paso de Ocean Beach, con armero y depósito. Incluido en el Pack Vintage Vice City.',
    body: 'El **Pack Vintage Vice City** incluye un garaje personal en **Shore Court**, a un paso de las playas de **Ocean Beach**, con armero y un depósito para mercancía robada. Viene con el sedán Vapid Stanier del 55.',
    sources: [{ ...S.vintage, evidence: 'Ficha «Vapid Stanier (55) y garaje personal»: Shore Court, junto a Ocean Beach' }],
    reference: 'Web oficial, Pack Vintage Vice City: ficha «Vapid Stanier (55) y garaje personal».',
  }),
  documented('garaje-crosstown-gta-plus', 'Garaje de Crosstown (GTA+)', 'garajes', {
    subcategory: 'Garaje',
    anchor: 'crosstown',
    excerpt: 'Garaje en el distrito de Crosstown para miembros de GTA+, disponible a partir del capítulo 3.',
    body: 'Los miembros de **GTA+** reciben un garaje en el distrito de **Crosstown** junto al deportivo Annis Elegy de Venturas BLVD del 90. Según Rockstar, está disponible a partir del capítulo 3.',
    sources: [{ ...S.gtaPlus, evidence: 'Ventaja «Elegy de Venturas BLVD del 90»: garaje en el distrito de Crosstown' }],
    reference: 'Web oficial, GTA+: ventaja «Elegy de Venturas BLVD del 90».',
  }),
  documented('amarre-shitzu-squalo', 'Amarre del Shitzu Squalo', 'garajes', {
    subcategory: 'Amarre',
    anchor: 'washington-beach',
    related: ['gambit-bay'],
    excerpt: 'El barco Shitzu Squalo de la Ultimate Edition atraca en Washington Beach.',
    body: 'Según Rockstar, el **Shitzu Squalo** (Ultimate Edition), un Squalo con degradado rosa y azul, atraca en **Washington Beach**. La misma ficha recomienda la bahía de Gambito para pescar.',
    sources: [{ ...S.editions, evidence: 'Ficha «Shitzu Squalo»: atraca en Washington Beach' }],
    reference: 'Web oficial, Ediciones: ficha «Shitzu Squalo» (Washington Beach).',
  }),
  documented('taller-de-wyman', 'Taller de Wyman', 'garajes', {
    subcategory: 'Taller',
    excerpt: 'Wyman, coleccionista y mecánico, encarga buscar y restaurar coches clásicos abandonados. Ultimate Edition.',
    body: 'La **Ultimate Edition** incluye un encargo de **Wyman**, a quien Rockstar describe como coleccionista excéntrico y mecánico de confianza: buscar coches clásicos abandonados y restaurarlos. Una imagen oficial lo muestra en la entrada de su taller.',
    sources: [{ ...S.editions, evidence: 'Ficha «Colección de coches clásicos» e imagen de Wyman en la entrada de un taller' }],
    reference: 'Web oficial, Ediciones: ficha «Colección de coches clásicos». No indica la ubicación del taller.',
  }),

  /* Ocio */
  documented('the-rusty-anchor', 'The Rusty Anchor', 'ocio', {
    subcategory: 'Bar',
    excerpt: 'Bar que aparece en la galería oficial del lanzamiento, con Jason y Lucía bailando en una pista abarrotada.',
    body: 'Una de las capturas de la galería oficial del lanzamiento muestra el interior de **The Rusty Anchor**: un grupo de clientes brinda en primer plano mientras Jason y Lucía bailan al fondo.',
    sources: [{ ...S.gallery, evidence: 'Descripción oficial de la captura: «Dentro del bar The Rusty Anchor»' }],
    reference: 'Web oficial, Galería del lanzamiento: descripción de la captura. No indica su ubicación.',
  }),
  documented('delights-cabaret', 'Delights Cabaret', 'ocio', {
    subcategory: 'Club',
    excerpt: 'Local nocturno cuyo letrero de neón aparece en la galería oficial del lanzamiento.',
    body: 'Una captura de la galería oficial del lanzamiento muestra a una bailarina frente al letrero de neón del **Delights Cabaret**. Rockstar no dice dónde está ni quién lo regenta.',
    sources: [{ ...S.gallery, evidence: 'Descripción oficial de la captura: letrero de neón del Delights Cabaret' }],
    reference: 'Web oficial, Galería del lanzamiento: descripción de la captura. No indica su ubicación.',
  }),
  documented('hotel-ocean-view', 'Hotel Ocean View', 'ocio', {
    subcategory: 'Hotel',
    excerpt: 'Hotel que aparece en una imagen oficial del Pack Vintage Vice City, con Jason y Lucía delante.',
    body: 'Una imagen oficial del **Pack Vintage Vice City** muestra a Jason y Lucía delante del **hotel Ocean View**, con el Vapid Stanier del 55 aparcado detrás.',
    sources: [{ ...S.vintage, evidence: 'Descripción oficial de la imagen: delante del hotel Ocean View' }],
    reference: 'Web oficial, Pack Vintage Vice City: descripción de una imagen. No indica su ubicación.',
  }),

  /* Lugares de los personajes */
  documented('penitenciaria-de-leonida', 'Penitenciaría de Leónida', 'lugares-de-personajes', {
    subcategory: 'Prisión',
    characters: ['lucia-caminos'],
    related: ['leonida-state-prison'],
    excerpt: 'La prisión en la que Lucía Caminos cumplió condena, según la web oficial.',
    body: 'Rockstar cuenta que luchar por su familia llevó a **Lucía Caminos** a la Penitenciaría de Leónida, de la que salió por suerte.\n\nEl mapa oficial rotula una **Leonida State Prison**. Rockstar no ha dicho si es el mismo centro, así que los dos lugares se mantienen separados.',
    sources: [{ ...S.leonida, evidence: 'Ficha de Lucía Caminos: la penitenciaría de Leónida' }],
    reference: 'Web oficial, «Cosas de Leónida»: ficha de Lucía Caminos.',
  }),
  documented('only-raw-records', 'Only Raw Records', 'lugares-de-personajes', {
    subcategory: 'Discográfica',
    characters: ['dre-quan-priest', 'boobie-ike', 'real-dimez'],
    excerpt: 'El sello de Dre’Quan Priest, en colaboración con Boobie Ike. Real Dimez acaba de fichar por él.',
    body: "Según la web oficial, **Dre'Quan Priest** está al frente de Only Raw Records y su colaboración con **Boobie Ike** es lo que de verdad le importa a este último. El dúo **Real Dimez** ha firmado con el sello.",
    sources: [{ ...S.leonida, evidence: "Fichas de Boobie Ike, Dre'Quan Priest y Real Dimez" }],
    reference: "Web oficial, «Cosas de Leónida»: fichas de Boobie Ike, Dre'Quan Priest y Real Dimez.",
  }),
  documented('club-de-striptease-de-boobie-ike', 'Club de striptease de Boobie Ike', 'lugares-de-personajes', {
    subcategory: 'Club',
    characters: ['boobie-ike', 'dre-quan-priest'],
    excerpt: 'Uno de los negocios de Boobie Ike, leyenda local de Vice City. Rockstar no da su nombre.',
    body: "Rockstar cuenta que **Boobie Ike** levantó un imperio legal con propiedades inmobiliarias, un estudio de grabación y un club de striptease. **Dre'Quan Priest** contrataba artistas para ese club.\n\nLa web oficial no da el nombre del club. No lo identificamos con ningún local concreto sin una fuente que lo diga.",
    sources: [{ ...S.leonida, evidence: "Fichas de Boobie Ike y Dre'Quan Priest: el club de striptease de Boobie" }],
    reference: "Web oficial, «Cosas de Leónida»: fichas de Boobie Ike y Dre'Quan Priest.",
  }),
  documented('estudio-de-grabacion-de-boobie-ike', 'Estudio de grabación de Boobie Ike', 'lugares-de-personajes', {
    subcategory: 'Estudio de grabación',
    characters: ['boobie-ike'],
    related: ['only-raw-records'],
    excerpt: 'Parte del imperio legal de Boobie Ike, según la web oficial.',
    body: 'La web oficial incluye un estudio de grabación entre los negocios de **Boobie Ike**, junto a sus propiedades inmobiliarias y su club de striptease. Rockstar no aclara si es la sede de Only Raw Records.',
    sources: [{ ...S.leonida, evidence: 'Ficha de Boobie Ike: un estudio de grabación' }],
    reference: 'Web oficial, «Cosas de Leónida»: ficha de Boobie Ike.',
  }),
  documented('astillero-de-brian-heder', 'Astillero de Brian Heder', 'lugares-de-personajes', {
    subcategory: 'Astillero',
    region: 'leonida-keys',
    characters: ['brian-heder'],
    excerpt: 'Desde aquí sigue traficando Brian Heder, junto a su tercera esposa, Lori.',
    body: 'Rockstar presenta a **Brian Heder** como un narcotraficante de la época dorada del contrabando en los cayos. Sigue en el negocio desde su astillero, junto a su tercera esposa, **Lori**.',
    sources: [{ ...S.leonida, evidence: 'Ficha de Brian Heder: su astillero, en los cayos' }],
    reference: 'Web oficial, «Cosas de Leónida»: ficha de Brian Heder.',
  }),
  documented('piso-franco-de-jason', 'Piso franco de Jason', 'lugares-de-personajes', {
    subcategory: 'Vivienda',
    characters: ['jason-duval', 'brian-heder'],
    excerpt: 'La casa de Jason Duval. Brian Heder le deja vivir gratis en una de sus propiedades.',
    body: 'La web oficial cuenta que **Brian Heder** deja que **Jason** viva gratis en una de sus propiedades, a cambio de ayudarle a extorsionar a los vecinos.\n\nLa Ultimate Edition añade vehículos para el «piso franco de Jason»: una moto Dinka Enduro y un kayak Crest. Una imagen oficial muestra el exterior con su camioneta Vapid Ganado. Rockstar no dice si ese piso franco es la propiedad de Brian.',
    sources: [
      { ...S.leonida, evidence: 'Ficha de Brian Heder: Jason vive gratis en una de sus propiedades' },
      { ...S.editions, evidence: 'Ficha «Vehículos del piso franco de Jason» e imagen del exterior' },
    ],
    reference: 'Web oficial: ficha de Brian Heder y ficha «Vehículos del piso franco de Jason».',
  }),

  /* Actividades */
  documented('almacen-ptt-youngins', 'Almacén de los PTT Youngin$', 'actividades', {
    subcategory: 'Asalto',
    region: 'vice-city',
    excerpt: 'Recinto de una banda del sur de Vice City que se puede asaltar con la Ultimate Edition.',
    body: 'La **Ultimate Edition** permite asaltar el almacén de mercancía ilegal de los **PTT Youngin$**, una de las bandas más conocidas y activas en redes de las calles del sur de Vice City.',
    sources: [{ ...S.editions, evidence: 'Ficha «Almacén de mercancía ilegal de los PTT Youngin$»: Vice City sur' }],
    reference: 'Web oficial, Ediciones: ficha «Almacén de mercancía ilegal de los PTT Youngin$». Solo dice «Vice City sur».',
  }),
  documented('caza-y-pesca-en-mount-kalaga', 'Caza, pesca y pistas de tierra en Mount Kalaga', 'actividades', {
    subcategory: 'Caza y pesca',
    anchor: 'mount-kalaga',
    region: 'mount-kalaga',
    excerpt: 'Rockstar presenta Mount Kalaga como destino de caza, pesca y caminos de tierra.',
    body: 'La web oficial describe **Mount Kalaga**, junto a la frontera norte del estado, como un lugar con caza, pesca y caminos de tierra de primera, rodeado de bosques.',
    sources: [{ ...S.leonida, evidence: 'Ficha de Mount Kalaga: caza, pesca y caminos de tierra' }],
    reference: 'Web oficial, «Cosas de Leónida»: ficha de Mount Kalaga.',
  }),
  documented('pesca-en-gambit-bay', 'Pesca en Gambit Bay', 'actividades', {
    subcategory: 'Pesca',
    anchor: 'gambit-bay',
    excerpt: 'Rockstar recomienda la bahía de Gambito para pescar, en la ficha del barco Shitzu Squalo.',
    body: 'La ficha del **Shitzu Squalo** (Ultimate Edition) presenta la bahía de Gambito (**Gambit Bay** en el mapa) como un buen lugar para pescar.',
    sources: [{ ...S.editions, evidence: 'Ficha «Shitzu Squalo»: pesca en la bahía de Gambito' }],
    reference: 'Web oficial, Ediciones: ficha «Shitzu Squalo».',
  }),

  /* Infraestructura y calles */
  documented('sucursal-fleeca-bank', 'Sucursal de Fleeca Bank', 'lugares-de-interes', {
    subcategory: 'Banco',
    characters: ['jason-duval', 'lucia-caminos'],
    excerpt: 'Una sucursal del banco Fleeca aparece atracada por Jason y Lucía en la galería oficial del lanzamiento.',
    body: 'La primera captura de la galería oficial del lanzamiento muestra a Jason y Lucía atracando una sucursal de **Fleeca Bank**, con la cara tapada y subfusiles. Rockstar no dice en qué sucursal ni dónde está.',
    sources: [{ ...S.gallery, evidence: 'Descripción oficial de la captura: atraco a una sucursal de Fleeca Bank' }],
    reference: 'Web oficial, Galería del lanzamiento: descripción de la captura. No indica su ubicación.',
  }),
  documented('shore-drive', 'Shore Drive', 'carreteras', {
    subcategory: 'Calle',
    kicker: 'Carretera',
    related: ['garaje-shore-court'],
    excerpt: 'Calle que Rockstar cita en el Pack Vintage Vice City y en la ficha del Grotti Cheetah del 95.',
    body: 'Rockstar invita a pasear por **Shore Drive** con el Vapid Stanier del 55 del Pack Vintage Vice City, y presenta el Grotti Cheetah del 95 como un homenaje a esa calle. No indica por dónde pasa.',
    sources: [
      { ...S.vintage, evidence: 'Ficha «Vapid Stanier (55) y garaje personal»: pasearse por Shore Drive' },
      { ...S.editions, evidence: 'Ficha «Grotti Cheetah del 95»: homenaje a Shore Drive' },
    ],
    reference: 'Web oficial: Pack Vintage Vice City y ficha «Grotti Cheetah del 95». No indica el trazado.',
  }),
];

export const MAP_ADDITIONS: SeedEntry[] = [...POSTER_ENTRIES, ...OFFICIAL_PLACES];
