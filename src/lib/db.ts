import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { MIGRATIONS } from './migrations';
import { ensureSeed } from './seed';

/**
 * Capa de acceso a datos sobre el SQLite integrado en Node (node:sqlite).
 * Sin dependencias nativas: el mismo binario de Node trae el motor.
 * La conexión se reutiliza entre recargas en desarrollo mediante globalThis.
 */

type Params = SQLInputValue[];

const globalForDb = globalThis as unknown as { __hubDb?: DatabaseSync; __hubSeeded?: boolean };

export function dataDir() {
  return path.join(process.cwd(), 'data');
}

function open(): DatabaseSync {
  const file = process.env.DATABASE_PATH
    ? path.resolve(process.env.DATABASE_PATH)
    : path.join(dataDir(), 'hub.db');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file, { timeout: 5000 });
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA synchronous = NORMAL;');
  migrate(db);
  return db;
}

function migrate(db: DatabaseSync) {
  const { user_version: current } = db.prepare('PRAGMA user_version').get() as { user_version: number };
  if (current >= MIGRATIONS.length) return;
  // Algunas migraciones reconstruyen tablas: con las claves foráneas activas, DROP TABLE
  // dispararía los ON DELETE CASCADE. Se desactivan solo durante la migración (procedimiento
  // documentado por SQLite) y se comprueba la integridad al terminar.
  db.exec('PRAGMA foreign_keys = OFF');
  db.exec('BEGIN IMMEDIATE');
  try {
    // Relee dentro del bloqueo: otro proceso puede haber migrado mientras esperábamos.
    const { user_version: locked } = db.prepare('PRAGMA user_version').get() as { user_version: number };
    for (let v = locked; v < MIGRATIONS.length; v++) {
      db.exec(MIGRATIONS[v]);
      db.exec(`PRAGMA user_version = ${v + 1}`);
    }
    const broken = db.prepare('PRAGMA foreign_key_check').all();
    if (broken.length) throw new Error(`Migración abortada: ${broken.length} referencias rotas.`);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  } finally {
    db.exec('PRAGMA foreign_keys = ON');
  }
}

export function db(): DatabaseSync {
  if (!globalForDb.__hubDb) {
    globalForDb.__hubDb = open();
  }
  if (!globalForDb.__hubSeeded) {
    globalForDb.__hubSeeded = true;
    ensureSeed(globalForDb.__hubDb);
  }
  return globalForDb.__hubDb;
}

/** Copia a objeto plano: node:sqlite devuelve objetos sin prototipo. */
function plain<T>(row: unknown): T {
  return { ...(row as object) } as T;
}

export function all<T>(sql: string, ...params: Params): T[] {
  return db().prepare(sql).all(...params).map((r) => plain<T>(r));
}

export function get<T>(sql: string, ...params: Params): T | undefined {
  const row = db().prepare(sql).get(...params);
  return row ? plain<T>(row) : undefined;
}

export function run(sql: string, ...params: Params) {
  const res = db().prepare(sql).run(...params);
  return { changes: Number(res.changes), id: Number(res.lastInsertRowid) };
}

export function tx<T>(fn: () => T): T {
  const conn = db();
  conn.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    conn.exec('COMMIT');
    return out;
  } catch (err) {
    conn.exec('ROLLBACK');
    throw err;
  }
}

export function nowIso() {
  return new Date().toISOString();
}
