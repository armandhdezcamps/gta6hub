import Link from 'next/link';
import type { Metadata } from 'next';
import { searchEntries } from '@/lib/content';
import { entryHref, TYPE_LABELS } from '@/lib/taxonomy';
import type { EntryType } from '@/lib/types';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { EmptyState } from '@/components/ui/EmptyState';
import { Highlight } from '@/components/ui/Highlight';
import { Icon } from '@/components/ui/Icon';
import styles from './buscar.module.css';

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const q = (await searchParams).q;
  return { title: typeof q === 'string' && q ? `Resultados para «${q.slice(0, 60)}»` : 'Buscar', robots: { index: false, follow: true } };
}

export default async function BuscarPage({ searchParams }: { searchParams: SP }) {
  const raw = (await searchParams).q;
  const q = typeof raw === 'string' ? raw.trim().slice(0, 120) : '';
  const hits = q.length >= 2 ? searchEntries(q, 60) : [];
  const groups = (['news', 'guide', 'character', 'secret', 'location', 'vehicle'] as EntryType[])
    .map((t) => ({ type: t, items: hits.filter((h) => h.type === t) }))
    .filter((g) => g.items.length);

  return (
    <>
      <SectionMasthead crumbs={[{ name: 'Buscar', path: '/buscar' }]} kicker="Búsqueda" title={q ? `«${q}»` : 'Buscar'}>
        <form action="/buscar" method="get" role="search" className={styles.form}>
          <label className={styles.field}>
            <Icon name="search" size={20} />
            <span className="sr-only">Término de búsqueda</span>
            <input type="search" name="q" defaultValue={q} placeholder="Regiones, personajes, guías, noticias…" autoFocus={!q} />
          </label>
          <button type="submit" className="btn btn--primary">
            Buscar
          </button>
        </form>
        {q && <p className="t-meta" style={{ marginTop: 'var(--s-3)' }}>{hits.length} resultados · la búsqueda no distingue tildes ni mayúsculas</p>}
      </SectionMasthead>
      <div className={`wrap ${styles.body}`}>
        {q.length >= 2 && hits.length === 0 && (
          <EmptyState title="Sin resultados" action={{ href: '/mapa', label: 'Explorar el mapa' }}>
            <p>Prueba con un término más general, revisa la ortografía o navega por las secciones.</p>
          </EmptyState>
        )}
        {groups.map((g) => (
          <section key={g.type} className={styles.group} aria-labelledby={`g-${g.type}`}>
            <h2 id={`g-${g.type}`} className="t-label">
              {TYPE_LABELS[g.type].plural} · {g.items.length}
            </h2>
            <ol role="list">
              {g.items.map((h) => (
                <li key={h.id}>
                  <Link href={entryHref(h.type, h.slug)} className={styles.hit}>
                    <span className={styles.hitTitle}>{h.title}</span>
                    <span className={styles.hitSnippet}>{h.snippet ? <Highlight text={h.snippet} /> : h.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
