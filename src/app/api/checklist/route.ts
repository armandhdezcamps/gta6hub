import { getCurrentUser } from '@/lib/auth';
import { fail, json, readJson, sameOrigin } from '@/lib/http';
import { addChecklistItem, getChecklist } from '@/lib/marks';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail(401, 'Inicia sesión.');
  return json({ ok: true, items: getChecklist(user.id) });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, 'Origen no permitido.');
  const user = await getCurrentUser();
  if (!user) return fail(401, 'Inicia sesión.');
  const body = (await readJson(req)) as { label?: unknown } | null;
  const label = typeof body?.label === 'string' ? body.label.trim() : '';
  if (label.length < 1 || label.length > 140) return fail(400, 'La tarea debe tener entre 1 y 140 caracteres.');
  const item = addChecklistItem(user.id, label);
  if (!item) return fail(409, 'Has alcanzado el máximo de 300 tareas.');
  return json({ ok: true, item });
}
