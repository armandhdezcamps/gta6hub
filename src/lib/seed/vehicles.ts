import { SRC, type SeedEntry } from './types';

/**
 * VEHÍCULOS NOMBRADOS POR ROCKSTAR
 *
 * Solo se incluyen vehículos cuyo nombre aparece en material oficial (pies de foto de la
 * galería de GTA VI en rockstargames.com, consultada el 4 de diciembre de 2026).
 * - Fabricante: el que figura en el propio nombre oficial.
 * - Estadísticas: ninguna. No hay datos oficiales ni mediciones propias; los campos quedan vacíos.
 * - Imágenes: las capturas de estos vehículos están en las galerías «Ultimate Edition Benefits» y
 *   «Vintage Vice City Pack», que no forman parte de los recursos importados al repositorio.
 */
const VEHICLE_BODY = (name: string, extra: string) => `**${name}** aparece nombrado en la galería oficial de GTA VI publicada por Rockstar Games. ${extra}

## Lo que todavía no sabemos

- **Rendimiento:** no hay datos oficiales de velocidad, aceleración, frenada, tracción ni comportamiento todoterreno. Los publicaremos cuando los midamos en partida con un protocolo común.
- **Cómo conseguirlo:** pendiente de verificar en el juego.

:::nota
Ficha basada exclusivamente en material oficial. Si dispones de capturas propias del vehículo en el juego, puedes compartirlas en [Comunidad](/comunidad).
:::`;

function vehicle(
  slug: string,
  title: string,
  category: 'coches' | 'motocicletas' | 'embarcaciones',
  manufacturer: string | null,
  vehicleType: 'car' | 'motorcycle' | 'boat',
  caption: string,
  gallery: string,
  edition: string | null,
  extra: string,
  publishedAt: string,
): SeedEntry {
  return {
    type: 'vehicle',
    slug,
    title,
    kicker: edition ?? 'Galería oficial',
    excerpt: `${title}${manufacturer ? `, de ${manufacturer}` : ''}. Nombrado por Rockstar en la galería oficial${edition ? ` (${edition})` : ''}.`,
    category,
    verification: 'official',
    spoiler: 'none',
    publishedAt,
    data: {
      manufacturer,
      vehicleType,
      edition,
      obtain: null,
      stats: null,
      statsScale: null,
      statsConditions: null,
      officialCaption: caption,
    },
    body: VEHICLE_BODY(title, extra),
    sources: [
      {
        ...SRC.officialScreenshots,
        label: `Galería oficial de GTA VI — ${gallery}`,
        url: 'https://www.rockstargames.com/VI/media',
        evidence: `Pie de foto oficial «${caption}»`,
      },
    ],
  };
}

export const VEHICLES: SeedEntry[] = [
  vehicle(
    'grotti-cheetah-95',
    "'95 Grotti Cheetah",
    'coches',
    'Grotti',
    'car',
    "'95 Grotti Cheetah 01",
    'Ultimate Edition Benefits',
    'Ultimate Edition',
    'Según el nombre del archivo oficial de la captura, forma parte de las ventajas de la **Ultimate Edition**.',
    '2026-12-04T09:00:00.000Z',
  ),
  vehicle(
    'vapid-stanier-55',
    "'55 Vapid Stanier",
    'coches',
    'Vapid',
    'car',
    "'55 Vapid Stanier 01",
    'Vintage Vice City Pack',
    'Vintage Vice City Pack',
    'Su captura oficial pertenece a la galería del complemento **Vintage Vice City Pack**.',
    '2026-12-04T09:01:00.000Z',
  ),
  vehicle(
    'vapid-dominator-buggy-67',
    "'67 Vapid Dominator Buggy",
    'coches',
    'Vapid',
    'car',
    "'67 Vapid Dominator Buggy",
    'Screenshots',
    null,
    'La galería no indica si está vinculado a alguna edición.',
    '2026-12-04T09:02:00.000Z',
  ),
  vehicle(
    'vapid-ganado-retro-build',
    'Vapid Ganado Retro Build',
    'coches',
    'Vapid',
    'car',
    'Ganado Retro Build',
    'Screenshots',
    null,
    'El fabricante Vapid figura en el nombre del archivo oficial de la captura.',
    '2026-12-04T09:03:00.000Z',
  ),
  vehicle(
    'dinka-enduro',
    'Dinka Enduro',
    'motocicletas',
    'Dinka',
    'motorcycle',
    'Dinka Enduro Motorcycle',
    'Screenshots',
    null,
    'El pie de foto oficial lo identifica como motocicleta.',
    '2026-12-04T09:04:00.000Z',
  ),
  vehicle(
    'shitzu-squalo',
    'Shitzu Squalo',
    'embarcaciones',
    'Shitzu',
    'boat',
    'Shitzu Squalo',
    'Screenshots',
    null,
    'Embarcación nombrada en la galería oficial.',
    '2026-12-04T09:05:00.000Z',
  ),
  vehicle(
    'crest-kayak',
    'Crest Kayak',
    'embarcaciones',
    'Crest',
    'boat',
    'Crest Kayak',
    'Screenshots',
    null,
    'Kayak nombrado en la galería oficial.',
    '2026-12-04T09:06:00.000Z',
  ),
];
