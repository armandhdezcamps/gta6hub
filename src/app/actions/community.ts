'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { getEntryById } from '@/lib/content';
import { get } from '@/lib/db';
import { createComment, createPost, deleteOwnComment, report, votePost } from '@/lib/community';
import { clientKey, hit } from '@/lib/rate-limit';
import { entryHref, POST_KINDS, REPORT_REASONS, type PostKind, type ReportReason } from '@/lib/taxonomy';
import { REGIONS } from '@/lib/leonida';
import type { FormState } from './auth';

const CommentSchema = z.object({
  targetType: z.enum(['entry', 'post']),
  targetId: z.coerce.number().int().positive(),
  body: z.string().trim().min(2, 'El comentario está vacío.').max(2000, 'Máximo 2000 caracteres.'),
});

/** Página que muestra los comentarios de un contenido. Se calcula en el servidor: no se acepta una ruta del formulario. */
function commentsPath(targetType: string, targetId: number): string | null {
  if (targetType === 'post') return `/comunidad/${targetId}`;
  const entry = getEntryById(targetId);
  return entry ? entryHref(entry.type, entry.slug) : null;
}

export async function commentAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'Inicia sesión para comentar.' };
  if (!hit(`comment:${user.id}`, 6, 5 * 60_000)) return { error: 'Vas muy rápido. Espera un par de minutos antes de volver a comentar.' };
  const parsed = CommentSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fieldErrors: { body: parsed.error.issues[0].message }, values: { body: String(form.get('body') ?? '') } };
  const id = createComment(user.id, parsed.data.targetType, parsed.data.targetId, parsed.data.body);
  if (!id) return { error: 'Este contenido ya no admite comentarios.' };
  const path = commentsPath(parsed.data.targetType, parsed.data.targetId);
  if (path) revalidatePath(path);
  return { ok: true };
}

export async function deleteCommentAction(form: FormData) {
  const user = await getCurrentUser();
  if (!user) return;
  const id = Number(form.get('id'));
  if (!Number.isInteger(id)) return;
  const target = get<{ target_type: string; target_id: number }>('SELECT target_type, target_id FROM comments WHERE id = ?', id);
  if (!target || !deleteOwnComment(user.id, id)) return;
  const path = commentsPath(target.target_type, target.target_id);
  if (path) revalidatePath(path);
}

const PostSchema = z.object({
  kind: z.enum(Object.keys(POST_KINDS) as [PostKind, ...PostKind[]], { message: 'Elige un tipo de publicación.' }),
  title: z.string().trim().min(8, 'El título debe tener al menos 8 caracteres.').max(140, 'Máximo 140 caracteres.'),
  body: z.string().trim().min(30, 'Explícalo con algo más de detalle (mínimo 30 caracteres).').max(8000, 'Máximo 8000 caracteres.'),
  region: z
    .string()
    .optional()
    .transform((v) => (v && REGIONS.some((r) => r.slug === v) ? v : null)),
  spoilers: z.literal('ack', { message: 'Confirma que has señalado los spoilers.' }),
});

export async function createPostAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'Inicia sesión para publicar.' };
  const values = Object.fromEntries(['kind', 'title', 'body', 'region'].map((k) => [k, String(form.get(k) ?? '')]));
  if (!hit(`post:${user.id}`, 3, 30 * 60_000)) return { error: 'Has publicado varias veces seguidas. Espera un rato antes de publicar de nuevo.', values };
  const parsed = PostSchema.safeParse({
    kind: form.get('kind'),
    title: form.get('title'),
    body: form.get('body'),
    region: form.get('region') ?? undefined,
    spoilers: form.get('spoilers'),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors, values };
  }
  const id = createPost(user.id, { kind: parsed.data.kind, title: parsed.data.title, body: parsed.data.body, region: parsed.data.region });
  revalidatePath('/comunidad');
  redirect(`/comunidad/${id}?publicado=1`);
}

export async function voteAction(postId: number, value: -1 | 0 | 1): Promise<{ ok: boolean; score?: number; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: 'Inicia sesión para votar.' };
  if (![-1, 0, 1].includes(value) || !Number.isInteger(postId)) return { ok: false, error: 'Voto no válido.' };
  if (!hit(`vote:${user.id}`, 60, 60_000)) return { ok: false, error: 'Demasiados votos seguidos.' };
  const score = votePost(user.id, postId, value);
  if (score === null) return { ok: false, error: 'Esta publicación ya no está disponible.' };
  return { ok: true, score };
}

const ReportSchema = z.object({
  targetType: z.enum(['post', 'comment']),
  targetId: z.coerce.number().int().positive(),
  reason: z.enum(Object.keys(REPORT_REASONS) as [ReportReason, ...ReportReason[]]),
  details: z.string().trim().max(500).optional().default(''),
});

export async function reportAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'Inicia sesión para denunciar contenido.' };
  if (!hit(await clientKey(`report:${user.id}`), 10, 60 * 60_000)) return { error: 'Has enviado muchas denuncias. Inténtalo más tarde.' };
  const parsed = ReportSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: 'Elige un motivo.' };
  const res = report(user.id, parsed.data.targetType, parsed.data.targetId, parsed.data.reason, parsed.data.details);
  if (res === 'missing') return { error: 'Ese contenido ya no existe.' };
  if (res === 'duplicate') return { ok: true, values: { note: 'Ya habías denunciado este contenido. Moderación lo revisará.' } };
  return { ok: true, values: { note: 'Gracias. Moderación revisará la denuncia.' } };
}
