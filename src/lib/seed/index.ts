import type { DatabaseSync } from 'node:sqlite';
import { hashPasswordSync } from '../passwords';
import { CATEGORIES } from './categories';
import { NEWS } from './news';
import { GUIDES } from './guides';
import { CHARACTERS } from './characters';
import { SECRETS } from './secrets';
import { VEHICLES } from './vehicles';
import { LOCATIONS } from './locations';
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
