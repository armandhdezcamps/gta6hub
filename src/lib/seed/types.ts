import type { EntryType, Source, Spoiler, Verification } from '../types';

export interface SeedCategory {
  type: EntryType;
  slug: string;
  name: string;
  description: string;
}

export interface SeedEntry {
  type: EntryType;
  slug: string;
  title: string;
  kicker?: string;
  excerpt: string;
  body?: string;
  category?: string;
  verification: Verification;
  spoiler?: Spoiler;
  isDemo?: boolean;
  featured?: boolean;
  data?: Record<string, unknown>;
  sources?: Source[];
  seoTitle?: string;
  seoDescription?: string;
  /** Imagen del registro central de recursos. */
  imageAsset?: string;
  publishedAt: string;
  updatedAt?: string;
}

/** Fuentes verificadas reutilizadas en varias piezas. */
const ACCESSED = '2026-12-04';

export const SRC = {
  newswireLaunch: {
    label: 'Rockstar Newswire — «Grand Theft Auto VI Now Available»',
    url: 'https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available',
    date: '2026-11-19',
    publisher: 'Rockstar Games',
    accessed: ACCESSED,
  },
  newswireAlbum: {
    label: 'Rockstar Newswire — «Grand Theft Auto VI: The Album (Deluxe Edition)»',
    url: 'https://www.rockstargames.com/newswire/article/178ok8411a55o5',
    date: '2026-11-23',
    publisher: 'Rockstar Games',
    accessed: ACCESSED,
  },
  newswireStore: {
    label: 'Rockstar Newswire — «Shop New Additions to the Grand Theft Auto VI Collection at the Rockstar Store»',
    url: 'https://www.rockstargames.com/newswire/article/759127o57o8148',
    date: '2026-12-03',
    publisher: 'Rockstar Games',
    accessed: ACCESSED,
  },
  officialSite: {
    label: 'Web oficial de Grand Theft Auto VI',
    url: 'https://www.rockstargames.com/VI',
    publisher: 'Rockstar Games',
    accessed: ACCESSED,
  },
  onlyInLeonida: {
    label: 'Web oficial — «Only in Leonida» (personajes y regiones)',
    url: 'https://www.rockstargames.com/VI/only-in-leonida',
    publisher: 'Rockstar Games',
    accessed: ACCESSED,
  },
  officialMap: {
    label: 'Mapa oficial de Leónida (póster), galería oficial de GTA VI',
    url: 'https://www.rockstargames.com/VI/media',
    publisher: 'Rockstar Games',
    accessed: ACCESSED,
    license: '© Rockstar Games',
  },
  officialScreenshots: {
    label: 'Galería oficial de GTA VI — capturas',
    url: 'https://www.rockstargames.com/VI/media/screenshots',
    publisher: 'Rockstar Games',
    accessed: ACCESSED,
    license: '© Rockstar Games',
  },
  wikipedia: {
    label: 'Wikipedia (en) — Grand Theft Auto VI, con referencias a prensa',
    url: 'https://en.wikipedia.org/wiki/Grand_Theft_Auto_VI',
    publisher: 'Wikipedia',
    accessed: ACCESSED,
    license: 'CC BY-SA 4.0 (texto); solo se citan hechos, no se reproduce el texto',
  },
} as const;
