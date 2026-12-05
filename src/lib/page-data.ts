import { notFound } from 'next/navigation';
import { can, getCurrentUser } from './auth';
import { getEntry, incrementViews } from './content';
import type { EntryType } from './types';

/**
 * Carga una entrada para su página pública. El equipo editorial puede previsualizar
 * borradores; el resto recibe 404. Registra la visita solo en contenido publicado.
 */
export async function loadEntry<D = Record<string, unknown>>(type: EntryType, slug: string, opts: { count?: boolean } = {}) {
  const user = await getCurrentUser();
  const staff = can(user, 'content.manage');
  const entry = getEntry<D>(type, slug, { includeDrafts: staff });
  if (!entry) notFound();
  const preview = entry.status !== 'published';
  if (!preview && opts.count !== false) incrementViews(entry.id);
  return { entry, preview, user, staff };
}
