#!/usr/bin/env node
/**
 * Crea una cuenta de administración o asciende una existente.
 *
 *   ADMIN_PASSWORD='frase-larga-y-secreta' npm run admin:create -- --email tu@correo --username tunombre
 *
 * La contraseña se lee de la variable de entorno para que no quede en el historial
 * de la terminal como argumento. Usa el mismo formato scrypt que la aplicación.
 */
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { email: { type: 'string' }, username: { type: 'string' } } });
const password = process.env.ADMIN_PASSWORD;
if (!values.email || !values.username || !password) {
  console.error('Uso: ADMIN_PASSWORD=… npm run admin:create -- --email <correo> --username <nombre>');
  process.exit(1);
}
if (password.length < 10) {
  console.error('La contraseña debe tener al menos 10 caracteres.');
  process.exit(1);
}
const file = process.env.DATABASE_PATH ? path.resolve(process.env.DATABASE_PATH) : path.join(process.cwd(), 'data', 'hub.db');
if (!fs.existsSync(file)) {
  console.error(`No existe la base de datos en ${file}. Arranca la aplicación una vez (npm run dev) para crearla.`);
  process.exit(1);
}
const db = new DatabaseSync(file);
const N = 16384;
const R = 8;
const P = 1;
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N, r: R, p: P });
const stored = `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${hash.toString('base64')}`;
const existing = db.prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE').get(values.email);
if (existing) {
  db.prepare("UPDATE users SET role = 'admin', password_hash = ?, banned_at = NULL WHERE id = ?").run(stored, existing.id);
  console.log(`Usuario existente ascendido a administrador (id ${existing.id}).`);
} else {
  const res = db
    .prepare("INSERT INTO users (email, username, password_hash, role) VALUES (?, ?, ?, 'admin')")
    .run(values.email, values.username, stored);
  console.log(`Administrador creado (id ${res.lastInsertRowid}).`);
}
