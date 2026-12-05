import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { createHash, randomBytes } from 'node:crypto';
import { all, get, run } from './db';
import type { Role, SessionUser } from './types';

export const SESSION_COOKIE = 'hub_session';
const SESSION_DAYS = 30;

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

/** Crea una sesión: el token viaja en cookie httpOnly; en la base solo se guarda su hash. */
export async function createSession(userId: number) {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  run('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)', sha256(token), userId, expires.toISOString());
  // Limpieza oportunista de sesiones caducadas.
  run('DELETE FROM sessions WHERE expires_at < ?', new Date().toISOString());
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) run('DELETE FROM sessions WHERE id = ?', sha256(token));
  store.delete(SESSION_COOKIE);
}

/** Cierra las demás sesiones del usuario y conserva la de esta petición (tras cambiar la contraseña). */
export async function revokeOtherSessions(userId: number) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  run('DELETE FROM sessions WHERE user_id = ? AND id <> ?', userId, token ? sha256(token) : '');
}

interface UserRow {
  id: number;
  email: string;
  username: string;
  role: Role;
  bio: string;
  created_at: string;
  banned_at: string | null;
}

/** Usuario de la petición actual (memorizado por petición con React.cache). */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = get<UserRow>(
    `SELECT u.id, u.email, u.username, u.role, u.bio, u.created_at, u.banned_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > ?`,
    sha256(token),
    new Date().toISOString(),
  );
  if (!row || row.banned_at) return null;
  return { id: row.id, email: row.email, username: row.username, role: row.role, bio: row.bio, createdAt: row.created_at };
});

/* ---------------- Permisos ---------------- */

const PERMISSIONS = {
  'admin.access': ['editor', 'moderator', 'admin'],
  'content.manage': ['editor', 'admin'],
  'media.manage': ['editor', 'admin'],
  'community.moderate': ['moderator', 'admin'],
  'users.manage': ['admin'],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(user: SessionUser | null | undefined, permission: Permission): boolean {
  return !!user && (PERMISSIONS[permission] as readonly Role[]).includes(user.role);
}

export async function requireUser(next = '/'): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/entrar?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requirePermission(permission: Permission): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect('/entrar?next=/admin');
  if (!can(user, permission)) {
    // Sin acceso al panel: fuera del panel. Con acceso pero sin este permiso: al resumen.
    // (Redirigir siempre a /admin provocaría un bucle para usuarios sin acceso.)
    redirect(can(user, 'admin.access') ? '/admin?denegado=1' : '/?acceso=restringido');
  }
  return user;
}

export function audit(userId: number | null, action: string, target = '') {
  run('INSERT INTO audit_log (user_id, action, target) VALUES (?, ?, ?)', userId, action, target);
}

export function recentAudit(limit = 12) {
  return all<{ id: number; action: string; target: string; created_at: string; username: string | null }>(
    `SELECT a.id, a.action, a.target, a.created_at, u.username
     FROM audit_log a LEFT JOIN users u ON u.id = a.user_id
     ORDER BY a.id DESC LIMIT ?`,
    limit,
  );
}
