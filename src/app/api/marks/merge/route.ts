import { getCurrentUser } from '@/lib/auth';
import { fail, json, readJson, sameOrigin } from '@/lib/http';
import { getUserMarks, mergeMarks, type MarkRef } from '@/lib/marks';

/** Incorpora a la cuenta el progreso que el usuario marcó como invitado. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, 'Origen no permitido.');
  const user = await getCurrentUser();
  if (!user) return fail(401, 'Inicia sesión para sincronizar tu progreso.');
  const body = (await readJson(req)) as { marks?: unknown } | null;
  if (!body || !Array.isArray(body.marks)) return fail(400, 'Petición no válida.');
  mergeMarks(user.id, body.marks as MarkRef[]);
  return json({ ok: true, marks: getUserMarks(user.id) });
}
