'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { audit, requirePermission } from '@/lib/auth';
import { closeReports, setTargetStatus } from '@/lib/community';
import { get, nowIso, run } from '@/lib/db';
import { DATA_SCHEMAS, SourceSchema } from '@/lib/entry-schema';
import { getAsset } from '@/lib/assets';
import { slugify } from '@/lib/markdown';
import { deleteMedia } from '@/lib/media';
import { ENTRY_TYPES, ROLES, SPOILERS, STATUSES, VERIFICATIONS, type EntryType } from '@/lib/types';
import type { FormState } from './auth';

/* =================== Contenido =================== */

const EntrySchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  type: z.enum(ENTRY_TYPES),
  title: z.string().trim().min(3, 'El titular es demasiado corto.').max(200),
  slug: z
    .string()
    .trim()
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones.'),
  kicker: z.string().trim().max(60).default(''),
  excerpt: z.string().trim().min(10, 'La entradilla debe tener al menos 10 caracteres.').max(400),
  body: z.string().max(100_000).default(''),
  categoryId: z.coerce.number().int().positive().optional().or(z.literal('').transform(() => undefined)),
  verification: z.enum(VERIFICATIONS),
  spoiler: z.enum(SPOILERS),
  isDemo: z.boolean(),
  featured: z.boolean(),
  coverId: z.coerce.number().int().positive().optional().or(z.literal('').transform(() => undefined)),
  imageAsset: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => v || undefined),
  data: z.string().default('{}'),
  sources: z.string().default('[]'),
  seoTitle: z.string().trim().max(70, 'Máximo 70 caracteres.').default(''),
  seoDescription: z.string().trim().max(170, 'Máximo 170 caracteres.').default(''),
  intent: z.enum(['draft', 'publish', 'archive']),
});

export async function saveEntryAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requirePermission('content.manage');
  const raw = Object.fromEntries(form);
  const parsed = EntrySchema.safeParse({
    ...raw,
    slug: String(raw.slug || slugify(String(raw.title ?? ''))),
    isDemo: raw.isDemo === 'on',
    featured: raw.featured === 'on',
    id: raw.id || undefined,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: 'Revisa los campos marcados.', fieldErrors };
  }
  const e = parsed.data;

  // Datos específicos del tipo (JSON validado)
  let data: unknown;
  try {
    data = JSON.parse(e.data || '{}');
  } catch {
    return { fieldErrors: { data: 'El JSON no es válido.' }, error: 'Revisa los campos marcados.' };
  }
  const dataCheck = DATA_SCHEMAS[e.type].safeParse(data);
  if (!dataCheck.success) {
    const i = dataCheck.error.issues[0];
    return { fieldErrors: { data: `${i.path.join('.') || 'data'}: ${i.message}` }, error: 'Revisa los campos marcados.' };
  }

  let sources: unknown;
  try {
    sources = JSON.parse(e.sources || '[]');
  } catch {
    return { fieldErrors: { sources: 'Formato de fuentes no válido.' } };
  }
  const srcCheck = z.array(SourceSchema).max(30).safeParse(sources);
  if (!srcCheck.success) return { fieldErrors: { sources: srcCheck.error.issues[0].message }, error: 'Revisa las fuentes.' };

  // La imagen del registro debe existir y no estar excluida (logos de terceros, versiones con marca…).
  if (e.imageAsset) {
    const asset = getAsset(e.imageAsset);
    if (!asset) return { fieldErrors: { imageAsset: 'Ese recurso no existe en el registro.' }, error: 'Revisa los campos marcados.' };
    if (asset.allowedUse === 'excluded') return { fieldErrors: { imageAsset: 'Ese recurso está excluido de publicación.' }, error: 'Revisa los campos marcados.' };
  }

  if (e.categoryId) {
    const cat = get<{ type: string }>('SELECT type FROM categories WHERE id = ?', e.categoryId);
    if (!cat || cat.type !== e.type) return { fieldErrors: { categoryId: 'Categoría no válida para este tipo.' } };
  }
  const clash = get<{ id: number }>('SELECT id FROM entries WHERE type = ? AND slug = ? AND locale = ?', e.type, e.slug, 'es');
  if (clash && clash.id !== e.id) return { fieldErrors: { slug: 'Ya existe otra entrada de este tipo con esa URL.' } };

  const status = e.intent === 'publish' ? 'published' : e.intent === 'archive' ? 'archived' : 'draft';
  const now = nowIso();
  const values = [
    e.title,
    e.slug,
    e.kicker,
    e.excerpt,
    e.body,
    e.categoryId ?? null,
    status,
    e.verification,
    e.spoiler,
    e.isDemo ? 1 : 0,
    e.featured ? 1 : 0,
    e.coverId ?? null,
    e.imageAsset ?? null,
    JSON.stringify(dataCheck.data),
    JSON.stringify(srcCheck.data),
    e.seoTitle || null,
    e.seoDescription || null,
  ] as const;

  let id = e.id;
  if (id) {
    const existing = get<{ published_at: string | null }>('SELECT published_at FROM entries WHERE id = ?', id);
    if (!existing) return { error: 'La entrada ya no existe.' };
    run(
      `UPDATE entries SET title = ?, slug = ?, kicker = ?, excerpt = ?, body = ?, category_id = ?, status = ?, verification = ?, spoiler = ?,
       is_demo = ?, featured = ?, cover_id = ?, image_asset = ?, data = ?, sources = ?, seo_title = ?, seo_description = ?, updated_at = ?,
       published_at = COALESCE(published_at, CASE WHEN ? = 'published' THEN ? END)
       WHERE id = ?`,
      ...values,
      now,
      status,
      now,
      id,
    );
    audit(user.id, `entry.${e.intent}`, `${e.type}/${e.slug}`);
  } else {
    id = run(
      `INSERT INTO entries (title, slug, kicker, excerpt, body, category_id, status, verification, spoiler, is_demo, featured, cover_id,
        image_asset, data, sources, seo_title, seo_description, type, author_id, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ...values,
      e.type,
      user.id,
      status === 'published' ? now : null,
      now,
      now,
    ).id;
    audit(user.id, 'entry.create', `${e.type}/${e.slug}`);
  }
  revalidatePath('/', 'layout');
  if (!e.id) redirect(`/admin/contenido/${id}?guardado=1`);
  return { ok: true, values: { status } };
}

export async function deleteEntryAction(form: FormData) {
  const user = await requirePermission('content.manage');
  const id = Number(form.get('id'));
  const row = get<{ type: EntryType; slug: string }>('SELECT type, slug FROM entries WHERE id = ?', id);
  if (row && form.get('confirm') === row.slug) {
    run('DELETE FROM entries WHERE id = ?', id);
    audit(user.id, 'entry.delete', `${row.type}/${row.slug}`);
    revalidatePath('/', 'layout');
    redirect(`/admin/contenido?tipo=${row.type}&borrado=1`);
  }
  redirect(`/admin/contenido/${id}?error=confirmacion`);
}

/* =================== Categorías =================== */

const CategorySchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  type: z.enum(ENTRY_TYPES),
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug no válido'),
  description: z.string().trim().max(300).default(''),
});

export async function saveCategoryAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requirePermission('content.manage');
  const raw = Object.fromEntries(form);
  const parsed = CategorySchema.safeParse({ ...raw, id: raw.id || undefined, slug: raw.slug || slugify(String(raw.name ?? '')) });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const c = parsed.data;
  const clash = get<{ id: number }>('SELECT id FROM categories WHERE type = ? AND slug = ?', c.type, c.slug);
  if (clash && clash.id !== c.id) return { error: 'Ya existe una categoría con ese slug para este tipo.' };
  if (c.id) {
    run('UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?', c.name, c.slug, c.description, c.id);
  } else {
    const pos = get<{ p: number }>('SELECT COALESCE(MAX(position), 0) + 1 AS p FROM categories WHERE type = ?', c.type)?.p ?? 0;
    run('INSERT INTO categories (type, slug, name, description, position) VALUES (?, ?, ?, ?, ?)', c.type, c.slug, c.name, c.description, pos);
  }
  audit(user.id, c.id ? 'category.update' : 'category.create', `${c.type}/${c.slug}`);
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function deleteCategoryAction(form: FormData) {
  const user = await requirePermission('content.manage');
  const id = Number(form.get('id'));
  const used = get<{ n: number }>('SELECT COUNT(*) AS n FROM entries WHERE category_id = ?', id)?.n ?? 0;
  if (used === 0) {
    const c = get<{ type: string; slug: string }>('SELECT type, slug FROM categories WHERE id = ?', id);
    run('DELETE FROM categories WHERE id = ?', id);
    if (c) audit(user.id, 'category.delete', `${c.type}/${c.slug}`);
  }
  revalidatePath('/admin/categorias');
}

/* =================== Medios =================== */

export async function deleteMediaAction(form: FormData) {
  const user = await requirePermission('media.manage');
  const id = Number(form.get('id'));
  const res = deleteMedia(id);
  if (res === 'ok') audit(user.id, 'media.delete', String(id));
  revalidatePath('/admin/medios');
}

/* =================== Moderación =================== */

const ModerationSchema = z.object({
  targetType: z.enum(['post', 'comment']),
  targetId: z.coerce.number().int().positive(),
  decision: z.enum(['hide', 'restore', 'remove', 'dismiss']),
});

export async function moderateAction(form: FormData) {
  const user = await requirePermission('community.moderate');
  const parsed = ModerationSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const { targetType, targetId, decision } = parsed.data;
  if (decision === 'hide') setTargetStatus(targetType, targetId, 'hidden');
  if (decision === 'restore') setTargetStatus(targetType, targetId, 'visible');
  if (decision === 'remove') setTargetStatus(targetType, targetId, 'removed');
  closeReports(targetType, targetId, user.id, decision === 'dismiss' || decision === 'restore' ? 'dismissed' : 'resolved');
  audit(user.id, `moderation.${decision}`, `${targetType}/${targetId}`);
  revalidatePath('/admin/moderacion');
  revalidatePath('/comunidad', 'layout');
}

/* =================== Usuarios =================== */

export async function setRoleAction(form: FormData) {
  const admin = await requirePermission('users.manage');
  const id = Number(form.get('id'));
  const role = String(form.get('role'));
  if (!Number.isInteger(id) || !(ROLES as readonly string[]).includes(role) || id === admin.id) return;
  run('UPDATE users SET role = ? WHERE id = ?', role, id);
  audit(admin.id, 'user.role', `${id}:${role}`);
  revalidatePath('/admin/usuarios');
}

export async function setBanAction(form: FormData) {
  const admin = await requirePermission('users.manage');
  const id = Number(form.get('id'));
  const ban = form.get('ban') === '1';
  if (!Number.isInteger(id) || id === admin.id) return;
  run('UPDATE users SET banned_at = ? WHERE id = ?', ban ? nowIso() : null, id);
  if (ban) run('DELETE FROM sessions WHERE user_id = ?', id);
  audit(admin.id, ban ? 'user.ban' : 'user.unban', String(id));
  revalidatePath('/admin/usuarios');
}

export async function setEntryStatusAction(form: FormData) {
  const user = await requirePermission('content.manage');
  const id = Number(form.get('id'));
  const status = String(form.get('status'));
  if (!Number.isInteger(id) || !(STATUSES as readonly string[]).includes(status)) return;
  const now = nowIso();
  run(
    `UPDATE entries SET status = ?, updated_at = ?, published_at = COALESCE(published_at, CASE WHEN ? = 'published' THEN ? END) WHERE id = ?`,
    status,
    now,
    status,
    now,
    id,
  );
  audit(user.id, `entry.status.${status}`, String(id));
  revalidatePath('/', 'layout');
}
