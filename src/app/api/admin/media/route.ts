import { z } from 'zod';
import { audit, can, getCurrentUser } from '@/lib/auth';
import { fail, json, sameOrigin } from '@/lib/http';
import { MAX_UPLOAD, saveUpload } from '@/lib/media';

const Meta = z.object({
  alt: z.string().trim().min(5, 'Describe la imagen (texto alternativo, mínimo 5 caracteres).').max(300),
  credit: z.string().trim().min(2, 'Indica el autor o el titular de la imagen.').max(200),
  license: z.string().trim().min(2, 'Indica la licencia o el permiso de uso.').max(200),
  sourceUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === '' || /^https?:\/\//.test(v), 'La URL de origen debe empezar por http(s)://')
    .transform((v) => v || null),
});

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, 'Origen no permitido.');
  const user = await getCurrentUser();
  if (!can(user, 'media.manage')) return fail(403, 'No tienes permiso para subir imágenes.');
  const form = await req.formData().catch(() => null);
  if (!form) return fail(400, 'Formulario no válido.');
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return fail(400, 'Selecciona una imagen.');
  if (file.size > MAX_UPLOAD) return fail(413, 'La imagen supera los 8 MB.');
  const meta = Meta.safeParse({
    alt: form.get('alt') ?? '',
    credit: form.get('credit') ?? '',
    license: form.get('license') ?? '',
    sourceUrl: form.get('sourceUrl') ?? '',
  });
  if (!meta.success) return fail(400, meta.error.issues[0].message);
  try {
    const saved = saveUpload(Buffer.from(await file.arrayBuffer()), { ...meta.data, userId: user!.id });
    audit(user!.id, 'media.upload', saved.file);
    return json({ ok: true, ...saved });
  } catch (err) {
    return fail(400, (err as Error).message);
  }
}
