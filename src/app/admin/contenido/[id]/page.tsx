import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requirePermission } from '@/lib/auth';
import { getCategories, getEntryById } from '@/lib/content';
import { DATA_HELP } from '@/lib/entry-schema';
import { listMedia } from '@/lib/media';
import { formatDate } from '@/lib/format';
import { entryHref, TYPE_LABELS } from '@/lib/taxonomy';
import { deleteEntryAction } from '@/app/actions/admin';
import { EntryEditor } from '../EntryEditor';
import { SavedNotice } from './SavedNotice';
import styles from '../../admin.module.css';
import { editorAssets } from '@/lib/assets';

export const metadata = { title: 'Editar entrada' };

export default async function EditEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requirePermission('content.manage');
  const id = Number((await params).id);
  const entry = Number.isInteger(id) ? getEntryById(id) : null;
  if (!entry) notFound();
  const sp = await searchParams;
  return (
    <>
      <SavedNotice />
      <header className={styles.pageHead}>
        <div>
          <p className="t-label">
            <Link href={`/admin/contenido?tipo=${entry.type}`} className="link">
              {entry.type === 'location' ? 'Localizaciones' : TYPE_LABELS[entry.type].plural}
            </Link>{' '}
            / #{entry.id}
          </p>
          <h1>Editar {TYPE_LABELS[entry.type].singular.toLowerCase()}</h1>
        </div>
        <p className="t-meta">
          Creada el {formatDate(entry.createdAt)} · Última edición {formatDate(entry.updatedAt)}
          {entry.authorName && ` · ${entry.authorName}`}
        </p>
      </header>
      <EntryEditor
        entry={{
          id: entry.id,
          type: entry.type,
          title: entry.title,
          slug: entry.slug,
          kicker: entry.kicker,
          excerpt: entry.excerpt,
          body: entry.body,
          categoryId: entry.category?.id ?? null,
          status: entry.status,
          verification: entry.verification,
          spoiler: entry.spoiler,
          isDemo: entry.isDemo,
          featured: entry.featured,
          coverId: entry.cover?.id ?? null,
          imageAsset: entry.imageAsset,
          data: JSON.stringify(entry.data, null, 2),
          sources: entry.sources,
          seoTitle: entry.seoTitle ?? '',
          seoDescription: entry.seoDescription ?? '',
        }}
        categories={getCategories(entry.type).map((c) => ({ id: c.id, name: c.name }))}
        media={listMedia().map((m) => ({ id: m.id, file: m.file, alt: m.alt }))}
        assets={editorAssets()}
        dataHelp={DATA_HELP[entry.type]}
        publicHref={entryHref(entry.type, entry.slug)}
      />
      <section className={styles.dangerZone} aria-labelledby="borrar">
        <h2 id="borrar" className="t-h3">
          Eliminar entrada
        </h2>
        <p className="t-small t-muted">
          Se borra de forma permanente, junto con sus marcas de progreso y favoritos. Si solo quieres retirarla de la web, usa «Archivar». Para
          confirmar, escribe su URL: <code>{entry.slug}</code>
        </p>
        {sp.error === 'confirmacion' && <p className="field__error">La confirmación no coincide. No se ha borrado nada.</p>}
        <form action={deleteEntryAction} className={styles.inline}>
          <input type="hidden" name="id" value={entry.id} />
          <input name="confirm" className="input" placeholder={entry.slug} aria-label="Confirmación" style={{ minHeight: 38 }} autoComplete="off" />
          <button type="submit" className="btn btn--danger btn--sm">
            Eliminar definitivamente
          </button>
        </form>
      </section>
    </>
  );
}
