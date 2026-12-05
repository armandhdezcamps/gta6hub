import { SRC, type SeedEntry } from './types';

/**
 * ARCHIVO DE DESCUBRIMIENTOS
 * Cada expediente indica localización (o «No aplica»), fecha en que se documentó, evidencia
 * y nivel de verificación. Las teorías se presentan como teorías.
 */
export const SECRETS: SeedEntry[] = [
  {
    type: 'secret',
    slug: 'condados-de-leonida-documentacion',
    title: 'Los cinco condados de Leónida, según el mapa oficial',
    kicker: 'Cartografía',
    excerpt: 'El mapa oficial divide el estado en cinco condados: Lummox, Kelly, Leonard, Vice-Dale y Mariana.',
    category: 'localizaciones-especiales',
    verification: 'official',
    spoiler: 'none',
    featured: true,
    imageAsset: 'leonida-map-poster',
    publishedAt: '2026-12-04T09:00:00.000Z',
    data: {
      caseNumber: 'EXP-007',
      location: 'Todo el estado de Leónida',
      locationSlug: 'vice-dale-county',
      discoveredAt: '2026-12-04',
      evidence: [
        'Rótulos de condado impresos en el mapa oficial (póster de Rockstar Games).',
        'Lummox County (C5), Kelly County (F4), Leonard County (E7), Vice-Dale County (H7), Mariana County (J4).',
      ],
    },
    body: `El mapa oficial de Leónida, publicado por Rockstar en la galería de GTA VI, rotula cinco condados:

- **Lummox County**, al norte, alrededor de Mount Kalaga National Park.
- **Kelly County**, en el oeste interior, entre Port Gellhorn y Ambrosia.
- **Leonard County**, en el centro-este, junto a Lake Leonida y Belville.
- **Vice-Dale County**, donde se rotulan Vice City y su aeropuerto (VCIA).
- **Mariana County**, al suroeste, con Grassrivers y Watson Bay.

Las descripciones de posición son una lectura del propio mapa; el póster no traza los límites de cada condado.

Explóralos en el [mapa interactivo](/mapa).`,
    sources: [{ ...SRC.officialMap, evidence: 'Rótulos de los cinco condados en el póster oficial' }],
  },
  {
    type: 'secret',
    slug: 'visit-leonida-marca-turistica',
    title: '«Visit Leonida»: la marca turística del estado ficticio',
    kicker: 'Material oficial',
    excerpt: 'El mapa y las postales oficiales firman como «Visit Leonida», con su propio logotipo, y el póster incluye el gran sello del estado.',
    category: 'curiosidades',
    verification: 'official',
    spoiler: 'none',
    imageAsset: 'postcard-leonida-keys-landscape',
    publishedAt: '2026-12-04T09:05:00.000Z',
    data: {
      caseNumber: 'EXP-008',
      location: 'No aplica (material promocional)',
      discoveredAt: '2026-12-04',
      evidence: [
        'Leyenda del mapa oficial encabezada por el logotipo «Visit Leonida».',
        'Las seis postales oficiales de regiones llevan la firma «Visit Leonida».',
        'Sello «The Great State of Leonida» en el mapa oficial.',
      ],
    },
    body: `El material oficial de Rockstar presenta Leónida como si fuera un destino turístico real:

- La leyenda del **mapa oficial** está encabezada por el logotipo **«Visit Leonida»**.
- Las seis **postales oficiales** (Vice City, Leonida Keys, Grassrivers, Port Gellhorn, Ambrosia y Mount Kalaga National Park) llevan esa misma firma.
- El póster incluye el **gran sello del estado** y el lema «The Great State of Leonida».

> Lectura de la redacción: es la versión de Leónida de las campañas de promoción turística de los estados de EE. UU., coherente con el tono satírico de la saga.`,
    sources: [SRC.officialMap, { ...SRC.officialMap, label: 'Galería oficial de GTA VI — postales de las regiones', url: 'https://www.rockstargames.com/VI/media/artwork-wallpapers' }],
  },
  {
    type: 'secret',
    slug: 'vice-city-vuelve-como-escenario-principal',
    title: 'Vice City vuelve como escenario principal por primera vez desde 2006',
    kicker: 'Saga',
    excerpt: 'La ciudad de GTA: Vice City (2002) y Vice City Stories (2006) regresa, ahora dentro de un estado entero: Leónida.',
    category: 'curiosidades',
    verification: 'official',
    spoiler: 'none',
    imageAsset: 'vice-city-01',
    publishedAt: '2026-11-26T09:00:00.000Z',
    data: {
      caseNumber: 'EXP-001',
      region: 'vice-city',
      location: 'Vice City (cuadrícula G7 del mapa oficial)',
      locationSlug: 'vice-city',
      discoveredAt: '2023-12-04',
      evidence: ['Web oficial: el juego transcurre en Vice City, en el estado de Leónida.'],
    },
    body: `Vice City fue el escenario de **Grand Theft Auto: Vice City** (2002) y de **Vice City Stories** (2006), ambientados en los ochenta. GTA VI la recupera casi veinte años después, en el presente y a otra escala: ya no es una ciudad aislada, sino la gran ciudad de un estado completo, Leónida.

Rockstar la presenta como «el lado más oscuro del lugar más soleado de Estados Unidos».`,
    sources: [SRC.officialSite, SRC.wikipedia],
  },
  {
    type: 'secret',
    slug: 'love-is-a-long-road-tom-petty-primer-trailer',
    title: '«Love Is a Long Road»: por qué suena Tom Petty en el primer tráiler',
    kicker: 'Música',
    excerpt: 'Una canción de 1989 sobre seguir adelante a pesar de todo, elegida para presentar a una pareja que huye hacia delante.',
    category: 'referencias',
    verification: 'official',
    spoiler: 'minor',
    imageAsset: 'jason-and-lucia-robbery-landscape',
    publishedAt: '2026-11-26T09:10:00.000Z',
    data: {
      caseNumber: 'EXP-002',
      location: 'No aplica (primer tráiler)',
      discoveredAt: '2023-12-04',
      evidence: ['La canción suena en el primer tráiler oficial (diciembre de 2023).'],
    },
    body: `El primer tráiler de GTA VI se monta sobre «Love Is a Long Road», de Tom Petty, incluida en *Full Moon Fever* (1989).

## Lectura editorial

> Esta parte es interpretación de la redacción, no información oficial.

La canción habla de seguir adelante cuando todo empuja en contra, y el tráiler termina con la pareja protagonista lanzada a la carretera tras un atraco. Rockstar suele escoger la música de sus tráileres como comentario sobre lo que muestra.`,
    sources: [SRC.wikipedia],
  },
  {
    type: 'secret',
    slug: 'hot-together-pointer-sisters-segundo-trailer',
    title: '«Hot Together», de The Pointer Sisters, en el segundo tráiler',
    kicker: 'Música',
    excerpt: 'El segundo tráiler cambia la carretera por el romance peligroso con un tema de The Pointer Sisters.',
    category: 'referencias',
    verification: 'official',
    spoiler: 'minor',
    imageAsset: 'jason-and-lucia-beach-landscape',
    publishedAt: '2026-11-26T09:20:00.000Z',
    data: {
      caseNumber: 'EXP-003',
      location: 'No aplica (segundo tráiler)',
      discoveredAt: '2025-05-06',
      evidence: ['La canción suena en el segundo tráiler oficial (mayo de 2025).'],
    },
    body: `El segundo tráiler, publicado el 6 de mayo de 2025, usa «Hot Together», de The Pointer Sisters.

> Interpretación de la redacción: si el primer tráiler hablaba del camino, el segundo habla de la pareja. El título de la canción resume la relación entre Jason y Lucia que el vídeo pone en primer plano.`,
    sources: [SRC.wikipedia],
  },
  {
    type: 'secret',
    slug: 'lucia-primera-protagonista-femenina-era-3d',
    title: 'Lucia, la primera protagonista femenina desde el salto al 3D',
    kicker: 'Saga',
    excerpt: 'Desde GTA III (2001), todas las entregas principales habían tenido protagonistas masculinos. GTA VI rompe esa norma.',
    category: 'curiosidades',
    verification: 'official',
    spoiler: 'none',
    imageAsset: 'lucia-caminos-04',
    publishedAt: '2026-11-27T09:00:00.000Z',
    data: {
      caseNumber: 'EXP-004',
      location: 'No aplica',
      discoveredAt: '2025-05-06',
      evidence: ['Web oficial: Lucia Caminos es una de las dos protagonistas jugables.'],
    },
    body: `Desde que la saga pasó al 3D con **GTA III** (2001), todas las entregas principales habían tenido protagonistas masculinos. Lucia Caminos es la primera protagonista femenina de esa era y comparte el papel con Jason Duval.

GTA Online sí permitía crear personajes femeninos, pero eran avatares personalizados, no protagonistas de una historia escrita.`,
    sources: [SRC.onlyInLeonida, SRC.wikipedia],
  },
  {
    type: 'secret',
    slug: 'only-in-leonida-guino-florida-man',
    title: '«Only in Leonida»: el guiño al fenómeno «Florida Man»',
    kicker: 'Interpretación',
    excerpt: 'El nombre de la sección oficial de personajes y lugares recuerda a una coletilla de internet muy concreta. ¿Casualidad?',
    category: 'teorias',
    verification: 'theory',
    spoiler: 'none',
    imageAsset: 'vice-city-05',
    publishedAt: '2026-11-28T09:00:00.000Z',
    data: {
      caseNumber: 'EXP-005',
      location: 'No aplica (web oficial)',
      discoveredAt: '2025-05-06',
      evidence: ['Hecho: la sección oficial se titula «Only in Leonida».', 'Interpretación: la relación con «Only in Florida» / «Florida Man» no está confirmada por Rockstar.'],
    },
    body: `**Lo que es un hecho:** la sección de la web oficial que presenta personajes y regiones se titula «Only in Leonida».

**Lo que es interpretación:** la fórmula recuerda a «Only in Florida» y al fenómeno «Florida Man», los titulares virales sobre sucesos insólitos en Florida. El primer tráiler ya incluía un montaje de vídeos de estilo redes sociales en la misma línea.

Rockstar no ha explicado el nombre, así que lo clasificamos como **teoría**.`,
    sources: [SRC.onlyInLeonida],
  },
  {
    type: 'secret',
    slug: 'bonnie-y-clyde-inspiracion-gta-vi',
    title: '¿Bonnie y Clyde en Leónida? Lo que se publicó y lo que se sabe',
    kicker: 'Teoría',
    excerpt: 'En 2022, la prensa habló de una pareja protagonista inspirada en Bonnie y Clyde. Rockstar nunca ha usado esa comparación.',
    category: 'teorias',
    verification: 'theory',
    spoiler: 'none',
    imageAsset: 'jason-and-lucia-lock-and-load-landscape',
    publishedAt: '2026-11-28T09:30:00.000Z',
    data: {
      caseNumber: 'EXP-006',
      location: 'No aplica',
      discoveredAt: '2022-07',
      evidence: [
        'Informe de Bloomberg (julio de 2022): pareja protagonista inspirada en Bonnie y Clyde.',
        'Hecho oficial: Jason y Lucia se presentan como pareja.',
        'Sin confirmación oficial de la referencia.',
      ],
    },
    body: `En julio de 2022, un reportaje de Bloomberg afirmó que GTA VI tendría una pareja protagonista inspirada en **Bonnie y Clyde**, la pareja de atracadores de la Gran Depresión.

## Lo que se ha confirmado después

Rockstar presenta a Jason y Lucia como pareja, y los dos tráileres los muestran actuando juntos al margen de la ley.

## Lo que no

Rockstar no ha utilizado nunca la comparación con Bonnie y Clyde. Mientras no lo haga, es una **teoría** apoyada en un informe de prensa, no un dato oficial.`,
    sources: [SRC.wikipedia, SRC.onlyInLeonida],
  },
];
