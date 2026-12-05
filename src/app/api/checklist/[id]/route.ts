import { getCurrentUser } from '@/lib/auth';
import { fail, json, readJson, sameOrigin } from '@/lib/http';
import { deleteChecklistItem, updateChecklistItem } from '@/lib/marks';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!sameOrigin(req)) return fail(403, 'Origen no permitido.');
  const user = await getCurrentUser();
  if (!user) return fail(401, 'Inicia sesión.');
  const id = Number((await params).id);
  const body = (await readJson(req)) as { done?: unknown } | null;
  if (!Number.isInteger(id) || typeof body?.done !== 'boolean') return fail(400, 'Petición no válida.');
  if (!updateChecklistItem(user.id, id, body.done)) return fail(404, 'Tarea no encontrada.');
  return json({ ok: true });
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!sameOrigin(req)) return fail(403, 'Origen no permitido.');
  const user = await getCurrentUser();
  if (!user) return fail(401, 'Inicia sesión.');
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return fail(400, 'Petición no válida.');
  if (!deleteChecklistItem(user.id, id)) return fail(404, 'Tarea no encontrada.');
  return json({ ok: true });
}
