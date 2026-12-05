#!/usr/bin/env node
/**
 * Construye el registro central de recursos (src/lib/assets/registry.json) a partir de las
 * carpetas originales del repositorio, sin copiarlas ni modificarlas.
 * Requiere data/resource-audit.json (scripts/audit-resources.mjs).
 *
 * Cada recurso recibe: id estable, categoría, sujeto (personaje/región/serie), procedencia,
 * fuente, licencia conocida, uso permitido y estado de revisión.
 */
import fs from 'node:fs';
import path from 'node:path';

const audit = JSON.parse(fs.readFileSync('data/resource-audit.json', 'utf8'));
const byPath = new Map(audit.map((r) => [r.path, r]));
const today = '2026-12-04';

const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const SUBJECTS = {
  'jason-duval': 'Jason Duval',
  'lucia-caminos': 'Lucia Caminos',
  'jason-and-lucia': 'Jason y Lucia',
  'cal-hampton': 'Cal Hampton',
  'boobie-ike': 'Boobie Ike',
  'dre-quan-priest': 'Dre’Quan Priest',
  'real-dimez': 'Real Dimez',
  'raul-bautista': 'Raul Bautista',
  'brian-heder': 'Brian Heder',
  'vice-city': 'Vice City',
  'leonida-keys': 'Leonida Keys',
  'port-gellhorn': 'Port Gellhorn',
  grassrivers: 'Grassrivers',
  'mount-kalaga': 'Mount Kalaga National Park',
  ambrosia: 'Ambrosia',
};
const normSubject = (raw) => {
  const s = slug(raw.replace(/_/g, ' ')).replace('drequan', 'dre-quan').replace('mount-kalaga-national-park', 'mount-kalaga');
  if (s.startsWith('jason-and-lucia') || s.startsWith('jason-lucia')) return 'jason-and-lucia';
  return s;
};

const ROCKSTAR_LICENSE =
  '© Rockstar Games / Take-Two Interactive. Material oficial descargado de rockstargames.com/VI/media. Sin licencia explícita de redistribución para publicaciones digitales.';
const SOURCES = {
  screenshots: {
    label: 'Rockstar Games — GTA VI Media: Screenshots',
    url: 'https://www.rockstargames.com/VI/media/screenshots',
    archive: 'https://media-rockstargames-com.akamaized.net/VI/downloads/screenshots/GTAVI_Screenshots.zip',
  },
  artwork: {
    label: 'Rockstar Games — GTA VI Media: Artwork & Wallpapers',
    url: 'https://www.rockstargames.com/VI/media/artwork-wallpapers',
    archive: 'https://media-rockstargames-com.akamaized.net/VI/downloads/artwork_wallpapers/GTAVI_Artwork_Wallpapers.zip',
  },
};

const assets = [];
function add(rel, fields) {
  const a = byPath.get(rel);
  if (!a) return;
  assets.push({
    path: rel,
    width: a.width ?? null,
    height: a.height ?? null,
    bytes: a.bytes,
    sha256: a.sha256,
    addedAt: today,
    ...fields,
  });
}

for (const rel of byPath.keys()) {
  const parts = rel.split('/');
  const file = parts.at(-1);
  const base = file.replace(/\.[a-z]+$/i, '');

  if (parts[0] === 'GTAVI_Screenshots') {
    const kind = parts[1] === 'People' ? 'character' : 'place';
    const subject = normSubject(parts[2]);
    const num = base.match(/(\d+)$/)?.[1] ?? '';
    add(rel, {
      id: `${subject}-${num}`,
      name: `${SUBJECTS[subject] ?? parts[2]} ${num}`,
      category: kind === 'character' ? 'personajes' : 'lugares',
      kind: 'screenshot',
      subject,
      description: `Captura oficial de ${SUBJECTS[subject] ?? parts[2]} publicada por Rockstar Games.`,
      provenance: 'rockstar-official',
      owner: 'Rockstar Games / Take-Two Interactive',
      source: SOURCES.screenshots,
      license: ROCKSTAR_LICENSE,
      allowedUse: 'editorial-gated',
      reviewStatus: 'pending-rights',
      credit: 'Imagen: Rockstar Games',
    });
  } else if (parts[0] === 'GTAVI_Artwork_Wallpapers') {
    const set = parts[1];
    const variant = base.match(/_(landscape|portrait|square|ultrawide|tablet|phone(?:_[AB])?|Printable)$/i)?.[1]?.toLowerCase() ?? 'original';
    const withLogos = /With_Logo/i.test(set);
    let category = 'arte';
    let subject = normSubject(set);
    let id = `${slug(set)}-${slug(variant)}`;
    let description = `Ilustración oficial «${set.replace(/_/g, ' ')}» (${variant}).`;
    if (set === 'Postcards') {
      subject = normSubject(parts[2]);
      category = 'postales';
      id = `postcard-${subject}-${slug(variant)}`;
      description = `Postal oficial de ${SUBJECTS[subject] ?? parts[2]} (${variant}).`;
    } else if (set === 'Leonida_Map_and_Cover_Art_Poster') {
      const isMap = /Map/i.test(file);
      category = isMap ? 'mapa' : 'arte';
      subject = isMap ? 'leonida-map' : 'official-cover-art';
      id = slug(base);
      description = isMap
        ? `Mapa oficial de Leónida en formato póster (${/Printable/i.test(file) ? 'imprimible, máxima resolución' : 'pantalla'}).`
        : `Póster de la portada oficial (${/Printable/i.test(file) ? 'imprimible' : 'pantalla'}).`;
    } else if (/Cover_Art/.test(set)) {
      category = 'portadas';
    } else if (/Jason/.test(set)) {
      category = 'arte';
      subject = 'jason-and-lucia';
    } else {
      category = 'personajes';
    }
    add(rel, {
      id,
      name: `${set.replace(/_/g, ' ')}${set === 'Postcards' ? ` · ${parts[2].replace(/_/g, ' ')}` : ''} · ${variant}`,
      category,
      kind: set === 'Postcards' ? 'postcard' : category === 'mapa' ? 'map' : 'artwork',
      subject,
      variant,
      description,
      provenance: 'rockstar-official',
      owner: 'Rockstar Games / Take-Two Interactive',
      source: SOURCES.artwork,
      license: ROCKSTAR_LICENSE,
      allowedUse: withLogos ? 'excluded' : 'editorial-gated',
      reviewStatus: withLogos ? 'excluded' : 'pending-rights',
      exclusionReason: withLogos ? 'Incluye logotipos de Rockstar/GTA VI sobreimpresos: no se usa como imagen editorial.' : undefined,
      credit: 'Imagen: Rockstar Games',
    });
  } else if (parts[0] === 'LOGOS_GTA') {
    const isPrimary = file === 'IMAGEN_PRINCIPAL.png';
    const isSheet = file === 'logos_secunadrios.png';
    add(rel, {
      id: isPrimary ? 'brand-original-primary' : isSheet ? 'brand-original-sheet' : 'external-vi-logo-artwork',
      name: file,
      category: 'identidad',
      kind: 'brand-original',
      subject: 'gta6hub',
      description: isPrimary
        ? 'Logo principal de GTA6HUB (original, con transparencia).'
        : isSheet
          ? 'Lámina con 8 variantes secundarias de GTA6HUB (original, con transparencia).'
          : 'Grafismo «VI» con el estilo del logotipo oficial de GTA VI. No pertenece a la identidad GTA6HUB.',
      provenance: isPrimary || isSheet ? 'gta6hub-brand' : 'unknown',
      owner: isPrimary || isSheet ? 'GTA6HUB' : 'Desconocido (estilo de marca de Take-Two Interactive)',
      source: { label: 'Aportado por el titular del proyecto', url: null },
      license: isPrimary || isSheet ? 'Propiedad del proyecto GTA6HUB' : 'Desconocida',
      allowedUse: isPrimary || isSheet ? 'brand' : 'excluded',
      reviewStatus: isPrimary || isSheet ? 'approved' : 'excluded',
      exclusionReason: isPrimary || isSheet ? undefined : 'Reproduce el estilo del logotipo «VI» de Rockstar; usarlo como marca propia induciría a confusión.',
      credit: null,
    });
  }
}

// Ids únicos (por seguridad, si dos ficheros coincidieran en id).
const seen = new Map();
for (const a of assets) {
  const n = seen.get(a.id) ?? 0;
  if (n) a.id = `${a.id}-${n + 1}`;
  seen.set(a.id, n + 1);
}
assets.sort((a, b) => a.id.localeCompare(b.id));

fs.mkdirSync('src/lib/assets', { recursive: true });
fs.writeFileSync('src/lib/assets/registry.json', JSON.stringify(assets, null, 1));
const counts = assets.reduce((m, a) => ((m[a.allowedUse] = (m[a.allowedUse] ?? 0) + 1), m), {});
console.log(`${assets.length} recursos registrados`, counts);
