import Link from 'next/link';
import { requirePermission } from '@/lib/auth';
import { getCategories } from '@/lib/content';
import { DATA_HELP, DATA_TEMPLATES } from '@/lib/entry-schema';
import { listMedia } from '@/lib/media';
import { TYPE_LABELS } from '@/lib/taxonomy';
import { ENTRY_TYPES, type EntryType } from '@/lib/types';
import { EntryEditor } from '../EntryEditor';
import styles from '../../admin.module.css';
import { editorAssets } from '@/lib/assets';

export const metadata = { title: 'Nueva entrada' };

export default async function NewEntryPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePermission('content.manage');
  const tipo = (await searchParams).tipo;
  const type: EntryType = (ENTRY_TYPES as readonly string[]).includes(tipo ?? '') ? (tipo as EntryType) : 'news';
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <p className="t-label">
            <Link href={`/admin/contenido?tipo=${type}`} className="link">
              {type === 'location' ? 'Localizaciones' : TYPE_LABELS[type].plural}
            </Link>{' '}
            / Nueva
          </p>
          <h1>Nueva entrada · {TYPE_LABELS[type].singular}</h1>
        </div>
      </header>
      <EntryEditor
        entry={{
          type,
          title: '',
          slug: '',
          kicker: '',
          excerpt: '',
          body: '',
          categoryId: null,
          status: 'draft',
          verification: 'pending',
          spoiler: 'none',
          isDemo: false,
          featured: false,
          coverId: null,
          imageAsset: null,
          data: JSON.stringify(DATA_TEMPLATES[type], null, 2),
          sources: [],
          seoTitle: '',
          seoDescription: '',
        }}
        categories={getCategories(type).map((c) => ({ id: c.id, name: c.name }))}
        media={listMedia().map((m) => ({ id: m.id, file: m.file, alt: m.alt }))}
        assets={editorAssets()}
        dataHelp={DATA_HELP[type]}
      />
    </>
  );
}
