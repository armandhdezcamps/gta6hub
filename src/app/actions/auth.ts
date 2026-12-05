'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createSession, destroySession, getCurrentUser, revokeOtherSessions } from '@/lib/auth';
import { get, run } from '@/lib/db';
import { hashPassword, verifyDummyPassword, verifyPassword } from '@/lib/passwords';
import { clientKey, hit } from '@/lib/rate-limit';

export interface FormState {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
}

/** Solo permite redirecciones internas tras iniciar sesión. */
function safeNext(raw: FormDataEntryValue | null): string {
  const v = typeof raw === 'string' ? raw : '';
  return v.startsWith('/') && !v.startsWith('//') && !v.startsWith('/\\') ? v : '/perfil';
}

const RegisterSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Mínimo 3 caracteres.')
    .max(24, 'Máximo 24 caracteres.')
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Solo letras, números, punto, guion y guion bajo.'),
  email: z.string().trim().toLowerCase().email('Introduce un correo válido.').max(160),
  password: z.string().min(10, 'Mínimo 10 caracteres.').max(200, 'Demasiado larga.'),
  accept: z.literal('on', { message: 'Debes aceptar las normas de la comunidad.' }),
});

export async function registerAction(_prev: FormState, form: FormData): Promise<FormState> {
  const values = { username: String(form.get('username') ?? ''), email: String(form.get('email') ?? '') };
  if (!hit(await clientKey('register'), 5, 60 * 60_000)) {
    return { error: 'Demasiados registros desde esta conexión. Inténtalo más tarde.', values };
  }
  const parsed = RegisterSchema.safeParse({
    username: form.get('username'),
    email: form.get('email'),
    password: form.get('password'),
    accept: form.get('accept'),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors, values };
  }
  const { username, email, password } = parsed.data;
  if (get('SELECT 1 FROM users WHERE email = ?', email)) {
    return { fieldErrors: { email: 'Ya existe una cuenta con ese correo.' }, values };
  }
  if (get('SELECT 1 FROM users WHERE username = ?', username)) {
    return { fieldErrors: { username: 'Ese nombre ya está en uso.' }, values };
  }
  const { id } = run(
    'INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)',
    email,
    username,
    await hashPassword(password),
  );
  await createSession(id);
  // Tras el registro, la pantalla de bienvenida (salvo que viniera de una página concreta).
  const next = form.get('next');
  redirect(typeof next === 'string' && next && next !== '/perfil' ? safeNext(next) : '/bienvenida');
}

const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'Introduce tu correo.'),
  password: z.string().min(1, 'Introduce tu contraseña.'),
});

export async function loginAction(_prev: FormState, form: FormData): Promise<FormState> {
  const values = { email: String(form.get('email') ?? '') };
  if (!hit(await clientKey('login'), 8, 10 * 60_000)) {
    return { error: 'Demasiados intentos. Espera unos minutos antes de volver a probar.', values };
  }
  const parsed = LoginSchema.safeParse({ email: form.get('email'), password: form.get('password') });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors, values };
  }
  // Límite por cuenta además del de conexión: la IP puede falsearse si no hay un proxy de confianza delante.
  if (!hit(`login-account:${parsed.data.email}`, 10, 15 * 60_000)) {
    return { error: 'Demasiados intentos. Espera unos minutos antes de volver a probar.', values };
  }
  const user = get<{ id: number; password_hash: string; banned_at: string | null }>(
    'SELECT id, password_hash, banned_at FROM users WHERE email = ?',
    parsed.data.email,
  );
  // Mismo mensaje y mismo coste de cálculo para correo inexistente y contraseña errónea (no revela qué cuentas existen).
  const valid = user ? await verifyPassword(parsed.data.password, user.password_hash) : await verifyDummyPassword(parsed.data.password);
  if (!user || !valid) return { error: 'Correo o contraseña incorrectos.', values };
  if (user.banned_at) return { error: 'Esta cuenta está suspendida. Escríbenos si crees que es un error.', values };
  await createSession(user.id);
  redirect(safeNext(form.get('next')));
}

export async function logoutAction() {
  await destroySession();
  redirect('/');
}

const PasswordSchema = z.object({
  current: z.string().min(1, 'Introduce tu contraseña actual.'),
  next: z.string().min(10, 'Mínimo 10 caracteres.').max(200),
});

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'Tu sesión ha caducado.' };
  if (!hit(`password:${user.id}`, 5, 15 * 60_000)) return { error: 'Demasiados intentos. Espera unos minutos.' };
  const parsed = PasswordSchema.safeParse({ current: form.get('current'), next: form.get('next') });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors };
  }
  const row = get<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', user.id);
  if (!row || !(await verifyPassword(parsed.data.current, row.password_hash))) {
    return { fieldErrors: { current: 'La contraseña actual no es correcta.' } };
  }
  run('UPDATE users SET password_hash = ? WHERE id = ?', await hashPassword(parsed.data.next), user.id);
  // Si alguien tenía la sesión abierta en otro dispositivo, deja de tenerla.
  await revokeOtherSessions(user.id);
  return { ok: true };
}

const BioSchema = z.object({ bio: z.string().trim().max(280, 'Máximo 280 caracteres.') });

export async function updateBioAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'Tu sesión ha caducado.' };
  const parsed = BioSchema.safeParse({ bio: form.get('bio') ?? '' });
  if (!parsed.success) return { fieldErrors: { bio: parsed.error.issues[0].message } };
  run('UPDATE users SET bio = ? WHERE id = ?', parsed.data.bio, user.id);
  return { ok: true, values: { bio: parsed.data.bio } };
}
