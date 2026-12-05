import type { DatabaseSync } from 'node:sqlite';
import { hashPasswordSync } from '../passwords';
import { CATEGORIES } from './categories';
import { NEWS } from './news';
import { GUIDES } from './guides';
import { CHARACTERS } from './characters';
import { SECRETS } from './secrets';
import { VEHICLES } from './vehicles';
import { LOCATIONS } from './locations';
import { MAP_ADDITIONS, MAP_ADDITIONS_VERSION, MAP_CATEGORIES, MAP_CATEGORY_DESCRIPTIONS, MAP_PATCHES } from './map-additions';
import type { SeedEntry } from './types';

/**
 * Contenido inicial versionado (tabla meta → seed_version).
 *
 * v1: primera versión (incluía fichas DEMO y un esquema cartográfico propio).
 * v2: reconstrucción documental. Elimina todo el contenido de demostración y los marcadores
 *     del esquema, y actualiza el contenido editorial con fuentes enriquecidas e imágenes del
 *     registro de recursos. Respeta el estado (borrador/archivado) fijado desde /admin.
 * v3: retratos de protagonistas con encuadre vertical y punto focal (portraitFocus).
 *
 * Aviso: al subir de versión, el contenido sembrado (títulos, cuerpo, datos, fuentes) vuelve a
 * escribirse sobre las entradas del mismo tipo y slug. Las ediciones hechas en /admin sobre esas
 * entradas se pierden; las entradas creadas en /admin no se tocan.
 */
const SEED_VERSION = '3';

export const SEED_ENTRIES: SeedEntry[] = [...NEWS, ...GUIDES, ...CHARACTERS, ...SECRETS, ...VEHICLES, ...LOCATIONS];

/** Categorías de v1 que dejan de existir (sustituidas por otras documentables). */
const OBSOLETE_CATEGORIES: [string, string][] = [
  ['vehicle', 'deportivos'],
  ['vehicle', 'muscle'],
  ['vehicle', 'todoterreno'],
  ['location', 'puntos-de-interes'],
  ['location', 'lugares-secretos'],
];

export function ensureSeed(db: DatabaseSync) {
  bootstrapAdmin(db);
  applyVersionedSeed(db);
  ensureMapAdditions(db);
  ensureCopyFixes(db);
}

/**
 * Correcciones de redacción del contenido sembrado (5.0): sustituyen una frase concreta solo
 * si sigue presente en el texto. Si alguien la cambió desde el panel, no se toca nada.
 * Se aplican una vez (meta → copy_fixes).
 */
const COPY_FIXES_VERSION = '5.0-1';
const COPY_FIXES: { type: string; slug: string; from: string; to: string }[] = [
  {
    type: 'guide',
    slug: 'seguir-tu-progreso-mapa-favoritos-checklist',
    from: 'Guías, personajes, vehículos y expedientes de secretos pueden guardarse',
    to: 'Guías, personajes, vehículos y secretos pueden guardarse',
  },
];

function ensureCopyFixes(db: DatabaseSync) {
  const applied = () => (db.prepare(`SELECT value FROM meta WHERE key = 'copy_fixes'`).get() as { value: string } | undefined)?.value;
  if (applied() === COPY_FIXES_VERSION) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    if (applied() !== COPY_FIXES_VERSION) {
      const fix = db.prepare(`UPDATE entries SET body = replace(body, ?, ?) WHERE type = ? AND slug = ? AND instr(body, ?) > 0`);
      for (const f of COPY_FIXES) fix.run(f.from, f.to, f.type, f.slug, f.from);
      db.prepare(`INSERT OR REPLACE INTO meta (key, value) VALUES ('copy_fixes', ?)`).run(COPY_FIXES_VERSION);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function applyVersionedSeed(db: DatabaseSync) {
  const row = db.prepare(`SELECT value FROM meta WHERE key = 'seed_version'`).get() as { value: string } | undefined;
  if (row?.value === SEED_VERSION) return;

  db.exec('BEGIN IMMEDIATE');
  try {
    const again = db.prepare(`SELECT value FROM meta WHERE key = 'seed_version'`).get() as { value: string } | undefined;
    if (again?.value === SEED_VERSION) {
      db.exec('COMMIT');
      return;
    }

    // 1. Retirar contenido de demostración (v1) y marcadores del esquema propio.
    db.exec(`DELETE FROM entries WHERE is_demo = 1`);

    // 2. Categorías: crear/actualizar las vigentes y retirar las obsoletas si quedan vacías.
    const upsertCat = db.prepare(
      `INSERT INTO categories (type, slug, name, description, position) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(type, slug) DO UPDATE SET name = excluded.name, description = excluded.description, position = excluded.position`,
    );
    CATEGORIES.forEach((c, i) => upsertCat.run(c.type, c.slug, c.name, c.description, i));
    for (const [type, slug] of OBSOLETE_CATEGORIES) {
      db.prepare(
        `DELETE FROM categories WHERE type = ? AND slug = ? AND NOT EXISTS (SELECT 1 FROM entries e WHERE e.category_id = categories.id)`,
      ).run(type, slug);
    }

    // 3. Entradas: inserta las nuevas y actualiza el contenido de las existentes.
    const catId = db.prepare('SELECT id FROM categories WHERE type = ? AND slug = ?');
    const upsert = db.prepare(`
      INSERT INTO entries
        (type, slug, title, kicker, excerpt, body, category_id, status, verification, spoiler,
         is_demo, featured, image_asset, data, sources, seo_title, seo_description, published_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(type, slug, locale) DO UPDATE SET
        title = excluded.title, kicker = excluded.kicker, excerpt = excluded.excerpt, body = excluded.body,
        category_id = excluded.category_id, verification = excluded.verification, spoiler = excluded.spoiler,
        is_demo = 0, featured = excluded.featured, image_asset = excluded.image_asset, data = excluded.data,
        sources = excluded.sources, seo_title = excluded.seo_title, seo_description = excluded.seo_description,
        updated_at = excluded.updated_at`);

    const now = new Date().toISOString();
    for (const e of SEED_ENTRIES) {
      const cat = e.category ? (catId.get(e.type, e.category) as { id: number } | undefined) : undefined;
      upsert.run(
        e.type,
        e.slug,
        e.title,
        e.kicker ?? '',
        e.excerpt,
        e.body ?? '',
        cat?.id ?? null,
        e.verification,
        e.spoiler ?? 'none',
        e.featured ? 1 : 0,
        e.imageAsset ?? null,
        JSON.stringify(e.data ?? {}),
        JSON.stringify(e.sources ?? []),
        e.seoTitle ?? null,
        e.seoDescription ?? null,
        e.publishedAt,
        e.publishedAt,
        row ? now : (e.updatedAt ?? e.publishedAt),
      );
    }

    db.prepare(`INSERT OR REPLACE INTO meta (key, value) VALUES ('seed_version', ?)`).run(SEED_VERSION);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/**
 * Ampliación del mapa (5.0), ADITIVA e idempotente. Se aplica una sola vez por versión
 * (meta → map_additions) y nunca sobrescribe:
 *  - categorías: solo crea las que faltan; las descripciones de las existentes cambian solo si
 *    siguen con el texto sembrado original;
 *  - entradas: INSERT … ON CONFLICT DO NOTHING (si ya existe una con ese slug, se respeta);
 *  - datos de entradas existentes: solo añade claves que no tengan (json_set condicionado).
 * Una entrada de la ampliación borrada desde el panel no vuelve a aparecer, porque la versión
 * aplicada queda registrada.
 */
function ensureMapAdditions(db: DatabaseSync) {
  const applied = () => (db.prepare(`SELECT value FROM meta WHERE key = 'map_additions'`).get() as { value: string } | undefined)?.value;
  if (applied() === MAP_ADDITIONS_VERSION) return;

  db.exec('BEGIN IMMEDIATE');
  try {
    if (applied() === MAP_ADDITIONS_VERSION) {
      db.exec('COMMIT');
      return;
    }
    const nextPos = db.prepare(`SELECT COALESCE(MAX(position), 0) + 1 AS p FROM categories WHERE type = ?`);
    const insertCat = db.prepare(
      `INSERT INTO categories (type, slug, name, description, position) VALUES (?, ?, ?, ?, ?) ON CONFLICT(type, slug) DO NOTHING`,
    );
    for (const c of MAP_CATEGORIES) {
      const { p } = nextPos.get(c.type) as { p: number };
      insertCat.run(c.type, c.slug, c.name, c.description, p);
    }
    const describe = db.prepare(`UPDATE categories SET description = ? WHERE type = 'location' AND slug = ? AND description = ?`);
    for (const d of MAP_CATEGORY_DESCRIPTIONS) describe.run(d.to, d.slug, d.from);

    const catId = db.prepare('SELECT id FROM categories WHERE type = ? AND slug = ?');
    const insert = db.prepare(`
      INSERT INTO entries
        (type, slug, title, kicker, excerpt, body, category_id, status, verification, spoiler,
         is_demo, featured, image_asset, data, sources, seo_title, seo_description, published_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(type, slug, locale) DO NOTHING`);
    for (const e of MAP_ADDITIONS) {
      const cat = e.category ? (catId.get(e.type, e.category) as { id: number } | undefined) : undefined;
      insert.run(
        e.type,
        e.slug,
        e.title,
        e.kicker ?? '',
        e.excerpt,
        e.body ?? '',
        cat?.id ?? null,
        e.verification,
        e.spoiler ?? 'none',
        e.featured ? 1 : 0,
        e.imageAsset ?? null,
        JSON.stringify(e.data ?? {}),
        JSON.stringify(e.sources ?? []),
        e.seoTitle ?? null,
        e.seoDescription ?? null,
        e.publishedAt,
        e.publishedAt,
        e.updatedAt ?? e.publishedAt,
      );
    }

    const patch = db.prepare(
      `UPDATE entries SET data = json_set(data, '$.' || ?, ?) WHERE type = 'location' AND slug = ? AND json_extract(data, '$.' || ?) IS NULL`,
    );
    for (const p of MAP_PATCHES) patch.run(p.key, p.value, p.slug, p.key);

    db.prepare(`INSERT OR REPLACE INTO meta (key, value) VALUES ('map_additions', ?)`).run(MAP_ADDITIONS_VERSION);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/**
 * Si no hay ningún administrador y existen ADMIN_EMAIL / ADMIN_USERNAME / ADMIN_PASSWORD,
 * crea la cuenta. Las credenciales nunca se escriben en logs ni llegan al cliente.
 */
function bootstrapAdmin(db: DatabaseSync) {
  const { ADMIN_EMAIL: email, ADMIN_USERNAME: username, ADMIN_PASSWORD: password } = process.env;
  if (!email || !username || !password) return;
  const exists = db.prepare(`SELECT 1 FROM users WHERE role = 'admin' LIMIT 1`).get();
  if (exists) return;
  if (password.length < 10) {
    console.warn('[hub] ADMIN_PASSWORD debe tener al menos 10 caracteres; no se crea el administrador.');
    return;
  }
  db.prepare(
    `INSERT INTO users (email, username, password_hash, role) VALUES (?, ?, ?, 'admin')
     ON CONFLICT(email) DO UPDATE SET role = 'admin'`,
  ).run(email, username, hashPasswordSync(password));
  console.info('[hub] Cuenta de administración inicial creada.');
}
