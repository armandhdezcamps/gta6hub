import { getCurrentUser } from '@/lib/auth';
import { fail, json, readJson, sameOrigin } from '@/lib/http';
import { getUserMarks, isMarkKind, setMark } from '@/lib/marks';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail(401, 'Inicia sesión para sincronizar tu progreso.');
  return json({ ok: true, marks: getUserMarks(user.id) });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, 'Origen no permitido.');
  const user = await getCurrentUser();
  if (!user) return fail(401, 'Inicia sesión para sincronizar tu progreso.');
  const body = (await readJson(req)) as { entryId?: unknown; kind?: unknown; on?: unknown } | null;
  const entryId = Number(body?.entryId);
  if (!body || !Number.isInteger(entryId) || !isMarkKind(body.kind) || typeof body.on !== 'boolean') {
    return fail(400, 'Petición no válida.');
  }
  const ok = setMark(user.id, entryId, body.kind, body.on);
  if (!ok) return fail(404, 'Ese contenido ya no existe.');
  return json({ ok: true });
}
