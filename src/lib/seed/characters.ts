import { SRC, type SeedEntry } from './types';

/**
 * PERSONAJES — basados en la presentación oficial «Only in Leonida» (Rockstar Games).
 * Imágenes: ilustraciones y capturas oficiales del registro de recursos.
 * Relaciones: solo las que la web oficial describe; cada una cita su fuente.
 */
const OFFICIAL = 'Web oficial · Only in Leonida';
const PRESENTED = { label: 'Presentación en la web oficial', date: '2025-05-06' };
const TRAILER1 = { label: 'Primer tráiler', date: '2023-12-04' };
const TRAILER2 = { label: 'Segundo tráiler', date: '2025-05-06' };
const gallery = (slug: string, n: number) => Array.from({ length: n }, (_, i) => `${slug}-${String(i + 1).padStart(2, '0')}`);

const SPOILER_NOTE = `:::nota
Ficha basada en la presentación oficial previa al lanzamiento. No incluye spoilers de la historia.
:::`;

export const CHARACTERS: SeedEntry[] = [
  {
    type: 'character',
    slug: 'jason-duval',
    title: 'Jason Duval',
    kicker: 'Protagonista',
    excerpt: 'Quiere una vida fácil, pero todo se le complica. Creció entre estafadores, pasó por el Ejército y acabó trabajando para traficantes en los Cayos.',
    category: 'protagonistas',
    verification: 'official',
    spoiler: 'none',
    featured: true,
    imageAsset: 'jason-duval-02',
    publishedAt: '2026-11-22T09:00:00.000Z',
    seoTitle: 'Jason Duval (GTA 6): quién es, historia y relaciones',
    seoDescription: 'Ficha sin spoilers de Jason Duval, protagonista de GTA VI: su pasado, su relación con Lucia Caminos y su entorno en los Cayos.',
    data: {
      role: 'protagonista',
      fullName: 'Jason Duval',
      monogram: 'JD',
      affiliation: 'Leonida Keys',
      revealed: 'Nombre confirmado en mayo de 2025',
      portrait: 'jason-duval-02',
      portraitFocus: '40% 35%',
      gallery: gallery('jason-duval', 19),
      relations: [
        { slug: 'lucia-caminos', label: 'Pareja', source: OFFICIAL },
        { slug: 'cal-hampton', label: 'Amigo', source: OFFICIAL },
        { slug: 'brian-heder', label: 'Le deja vivir sin pagar alquiler en una de sus propiedades', source: OFFICIAL },
      ],
      facts: [
        { text: 'Creció rodeado de estafadores y delincuentes.', source: 'Web oficial' },
        { text: 'Sirvió en el Ejército.', source: 'Web oficial' },
        { text: 'Trabajó para traficantes en los Cayos de Leónida.', source: 'Web oficial' },
        { text: 'Es uno de los dos protagonistas jugables.', source: 'Web oficial' },
      ],
      appearances: [TRAILER1, TRAILER2, PRESENTED],
    },
    body: `Jason Duval es uno de los dos protagonistas de GTA VI. Rockstar lo presenta como alguien que busca una vida tranquila y no deja de meterse en problemas.

## Origen

Creció rodeado de estafadores y delincuentes. Intentó dejar atrás una adolescencia complicada en el Ejército y acabó en los Cayos de Leónida, trabajando para traficantes locales.

## Su entorno

**Brian Heder**, un traficante de los Cayos, le deja vivir sin pagar alquiler en una de sus propiedades. **Cal Hampton** es su amigo. Su vida cambia cuando se cruza con **Lucia Caminos**.

${SPOILER_NOTE}`,
    sources: [SRC.onlyInLeonida, SRC.officialScreenshots],
  },
  {
    type: 'character',
    slug: 'lucia-caminos',
    title: 'Lucia Caminos',
    kicker: 'Protagonista',
    excerpt: 'Aprendió a pelear desde niña y pasó por la Penitenciaría de Leónida. Ahora quiere una vida mejor. Primera protagonista femenina de la saga desde el salto al 3D.',
    category: 'protagonistas',
    verification: 'official',
    spoiler: 'none',
    featured: true,
    imageAsset: 'lucia-caminos-10',
    publishedAt: '2026-11-22T09:05:00.000Z',
    seoTitle: 'Lucia Caminos (GTA 6): quién es, historia y relaciones',
    seoDescription: 'Ficha sin spoilers de Lucia Caminos, protagonista de GTA VI: su paso por la Penitenciaría de Leónida y su relación con Jason Duval.',
    data: {
      role: 'protagonista',
      fullName: 'Lucia Caminos',
      monogram: 'LC',
      revealed: 'Nombre confirmado en mayo de 2025',
      portrait: 'lucia-caminos-10',
      portraitFocus: '46% 32%',
      gallery: gallery('lucia-caminos', 14),
      relations: [{ slug: 'jason-duval', label: 'Pareja', source: OFFICIAL }],
      facts: [
        { text: 'Aprendió a pelear desde niña.', source: 'Web oficial' },
        { text: 'Cumplió condena en la Penitenciaría de Leónida.', source: 'Web oficial' },
        { text: 'Quiere construirse una vida mejor.', source: 'Web oficial' },
        { text: 'El primer tráiler se abre con ella en un centro penitenciario.', source: 'Primer tráiler' },
      ],
      appearances: [TRAILER1, TRAILER2, PRESENTED],
    },
    body: `Lucia Caminos es la otra protagonista de GTA VI y la primera protagonista femenina de una entrega principal desde que la saga pasó al 3D con GTA III (2001).

## Origen

Aprendió a pelear desde niña y su historia arranca en la **Penitenciaría de Leónida**: el primer tráiler se abre con ella en un centro penitenciario. Rockstar la presenta decidida a construirse una vida mejor.

## Jason

Su relación con **Jason Duval** es el eje del juego: Rockstar los presenta como pareja.

${SPOILER_NOTE}`,
    sources: [SRC.onlyInLeonida, SRC.officialScreenshots],
  },
  {
    type: 'character',
    slug: 'cal-hampton',
    title: 'Cal Hampton',
    kicker: 'Secundario',
    excerpt: 'Amigo de Jason y socio de Brian. Pasa el tiempo escuchando las comunicaciones de la Guardia Costera.',
    category: 'secundarios',
    verification: 'official',
    spoiler: 'none',
    imageAsset: 'cal-hampton-portrait',
    publishedAt: '2026-11-22T09:10:00.000Z',
    data: {
      role: 'secundario',
      fullName: 'Cal Hampton',
      monogram: 'CH',
      portrait: 'cal-hampton-portrait',
      gallery: [...gallery('cal-hampton', 4), 'cal-hampton-landscape'],
      relations: [
        { slug: 'jason-duval', label: 'Amigo', source: OFFICIAL },
        { slug: 'brian-heder', label: 'Socio', source: OFFICIAL },
      ],
      facts: [
        { text: 'Es amigo de Jason Duval.', source: 'Web oficial' },
        { text: 'Trabaja con Brian Heder.', source: 'Web oficial' },
        { text: 'Escucha a escondidas las comunicaciones de la Guardia Costera.', source: 'Web oficial' },
      ],
      appearances: [PRESENTED],
    },
    body: `Cal Hampton forma parte del círculo de Jason: es su amigo y trabaja con Brian Heder.

Pasa el tiempo escuchando a escondidas las comunicaciones de la Guardia Costera.

${SPOILER_NOTE}`,
    sources: [SRC.onlyInLeonida, SRC.officialScreenshots],
  },
  {
    type: 'character',
    slug: 'boobie-ike',
    title: 'Boobie Ike',
    kicker: 'Secundario',
    excerpt: 'Una figura de Vice City con negocios inmobiliarios, un club de striptease y un estudio de grabación.',
    category: 'secundarios',
    verification: 'official',
    spoiler: 'none',
    imageAsset: 'boobie-ike-portrait',
    publishedAt: '2026-11-22T09:15:00.000Z',
    data: {
      role: 'secundario',
      fullName: 'Boobie Ike',
      monogram: 'BI',
      affiliation: 'Vice City · Only Raw Records',
      portrait: 'boobie-ike-portrait',
      gallery: [...gallery('boobie-ike', 4), 'boobie-ike-landscape'],
      relations: [{ slug: 'dre-quan-priest', label: 'Socios en Only Raw Records', source: OFFICIAL }],
      facts: [
        { text: 'Es una figura conocida de Vice City.', source: 'Web oficial' },
        { text: 'Tiene negocios inmobiliarios, un club de striptease y un estudio de grabación.', source: 'Web oficial' },
        { text: 'Comparte con Dre’Quan Priest el sello Only Raw Records.', source: 'Web oficial' },
      ],
      appearances: [PRESENTED],
    },
    body: `Boobie Ike es uno de los nombres propios de Vice City, con negocios que van del sector inmobiliario a un club de striptease y un estudio de grabación.

Comparte con **Dre'Quan Priest** el sello **Only Raw Records**.

${SPOILER_NOTE}`,
    sources: [SRC.onlyInLeonida, SRC.officialScreenshots],
  },
  {
    type: 'character',
    slug: 'dre-quan-priest',
    title: 'Dre’Quan Priest',
    kicker: 'Secundario',
    excerpt: 'Vinculado a Only Raw Records junto a Boobie Ike; el sello del dúo Real Dimez.',
    category: 'secundarios',
    verification: 'official',
    spoiler: 'none',
    imageAsset: 'dre-quan-priest-portrait',
    publishedAt: '2026-11-22T09:20:00.000Z',
    data: {
      role: 'secundario',
      fullName: 'Dre’Quan Priest',
      monogram: 'DP',
      affiliation: 'Only Raw Records',
      portrait: 'dre-quan-priest-portrait',
      gallery: [...gallery('dre-quan-priest', 4), 'dre-quan-priest-landscape'],
      relations: [
        { slug: 'boobie-ike', label: 'Socios en Only Raw Records', source: OFFICIAL },
        { slug: 'real-dimez', label: 'Artistas de Only Raw Records', source: OFFICIAL },
      ],
      facts: [
        { text: 'Está vinculado a Only Raw Records junto a Boobie Ike.', source: 'Web oficial' },
        { text: 'Real Dimez pertenece a Only Raw Records.', source: 'Web oficial' },
      ],
      appearances: [PRESENTED],
    },
    body: `Dre'Quan Priest es la otra mitad de **Only Raw Records**, el sello que comparte con Boobie Ike y al que pertenece el dúo **Real Dimez**.

${SPOILER_NOTE}`,
    sources: [SRC.onlyInLeonida, SRC.officialScreenshots],
  },
  {
    type: 'character',
    slug: 'real-dimez',
    title: 'Real Dimez',
    kicker: 'Secundario',
    excerpt: 'Bae-Luxe y Roxy, el dúo de rap viral fichado por Only Raw Records.',
    category: 'secundarios',
    verification: 'official',
    spoiler: 'none',
    imageAsset: 'real-dimez-portrait',
    publishedAt: '2026-11-22T09:25:00.000Z',
    data: {
      role: 'secundario',
      fullName: 'Bae-Luxe y Roxy',
      monogram: 'RD',
      affiliation: 'Only Raw Records',
      portrait: 'real-dimez-portrait',
      gallery: [...gallery('real-dimez', 4), 'real-dimez-landscape'],
      relations: [{ slug: 'dre-quan-priest', label: 'Su sello: Only Raw Records', source: OFFICIAL }],
      facts: [
        { text: 'Es un dúo de rap formado por Bae-Luxe y Roxy.', source: 'Web oficial' },
        { text: 'Ha firmado con Only Raw Records.', source: 'Web oficial' },
      ],
      appearances: [PRESENTED],
    },
    body: `Real Dimez es un dúo de rap formado por **Bae-Luxe** y **Roxy**. Han firmado con **Only Raw Records**, el sello de Dre'Quan Priest y Boobie Ike.

${SPOILER_NOTE}`,
    sources: [SRC.onlyInLeonida, SRC.officialScreenshots],
  },
  {
    type: 'character',
    slug: 'raul-bautista',
    title: 'Raul Bautista',
    kicker: 'Secundario',
    excerpt: 'Un atracador de bancos veterano.',
    category: 'secundarios',
    verification: 'official',
    spoiler: 'none',
    imageAsset: 'raul-bautista-portrait',
    publishedAt: '2026-11-22T09:30:00.000Z',
    data: {
      role: 'secundario',
      fullName: 'Raul Bautista',
      monogram: 'RB',
      portrait: 'raul-bautista-portrait',
      gallery: [...gallery('raul-bautista', 4), 'raul-bautista-landscape'],
      facts: [{ text: 'Es un atracador de bancos con experiencia.', source: 'Web oficial' }],
      appearances: [PRESENTED],
    },
    body: `Raul Bautista es un atracador de bancos veterano. La presentación oficial no lo vincula todavía con otros personajes.

${SPOILER_NOTE}`,
    sources: [SRC.onlyInLeonida, SRC.officialScreenshots],
  },
  {
    type: 'character',
    slug: 'brian-heder',
    title: 'Brian Heder',
    kicker: 'Secundario',
    excerpt: 'Un traficante de los Cayos con un varadero. Deja que Jason viva sin pagar alquiler en una de sus propiedades.',
    category: 'secundarios',
    verification: 'official',
    spoiler: 'none',
    imageAsset: 'brian-heder-portrait',
    publishedAt: '2026-11-22T09:35:00.000Z',
    data: {
      role: 'secundario',
      fullName: 'Brian Heder',
      monogram: 'BH',
      affiliation: 'Leonida Keys',
      portrait: 'brian-heder-portrait',
      gallery: [...gallery('brian-heder', 4), 'brian-heder-landscape'],
      relations: [
        { slug: 'jason-duval', label: 'Le cede una de sus propiedades', source: OFFICIAL },
        { slug: 'cal-hampton', label: 'Socio', source: OFFICIAL },
      ],
      facts: [
        { text: 'Es un traficante de los Cayos.', source: 'Web oficial' },
        { text: 'Tiene un varadero.', source: 'Web oficial' },
        { text: 'Deja que Jason viva sin pagar alquiler en una de sus propiedades.', source: 'Web oficial' },
      ],
      appearances: [PRESENTED],
    },
    body: `Brian Heder es un traficante de la vieja escuela asentado en los Cayos de Leónida, con un varadero. Deja que **Jason** viva sin pagar alquiler en una de sus propiedades y trabaja con **Cal Hampton**.

${SPOILER_NOTE}`,
    sources: [SRC.onlyInLeonida, SRC.officialScreenshots],
  },
];
