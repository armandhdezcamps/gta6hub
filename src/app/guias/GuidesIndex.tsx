import Link from 'next/link';
import { countEntries, getCategories, listEntries } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { readingMinutes } from '@/lib/markdown';
import { entryHref } from '@/lib/taxonomy';
import { collectionJsonLd } from '@/lib/seo';
import type { Category } from '@/lib/types';
import { Cover } from '@/components/editorial/Cover';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { SpoilerBadge, VerificationBadge } from '@/components/ui/Badges';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { JsonLd } from '@/components/ui/JsonLd';
import styles from './guides.module.css';

export const NO_SPOILERS = {
  slug: 'sin-spoilers',
  name: 'Guías sin spoilers',
  description: 'Todo lo que puedes leer sin que te destripen nada de la historia.',
};

const MISSION_CATS = ['misiones-principales', 'misiones-secundarias', 'coleccionables'];

export function GuidesIndex({ category }: { category?: Pick<Category, 'slug' | 'name' | 'description'> }) {
  const cats = getCategories('guide');
  const isVirtual = category?.slug === NO_SPOILERS.slug;
  const guides = listEntries({
    type: 'guide',
    category: category && !isVirtual ? category.slug : undefined,
    spoiler: isVirtual ? 'none' : undefined,
    order: 'position',
  });
  const total = countEntries({ type: 'guide' });
  const noSpoilerCount = countEntries({ type: 'guide', spoiler: 'none' });
  const path = category ? `/guias/categoria/${category.slug}` : '/guias';

  return (
    <>
      <JsonLd data={collectionJsonLd(category ? category.name : 'Guías de GTA VI', path, guides)} />
      <SectionMasthead
        crumbs={category ? [{ name: 'Guías', path: '/guias' }, { name: category.name, path }] : [{ name: 'Guías', path }]}
        kicker={category ? 'Guías · Sección' : 'Guías y walkthroughs'}
        title={category ? category.name : 'Guías'}
        lede={
          category
            ? category.description
            : 'Misiones, localizaciones, coleccionables y consejos. Cada guía indica su nivel de spoilers antes de abrirla y se actualiza cuando comprobamos algo nuevo.'
        }
        aside={
          <Link href={isVirtual ? '/guias' : `/guias/categoria/${NO_SPOILERS.slug}`} className={styles.spoilerLink}>
            <span className="t-label">Lectura segura</span>
            <span className={styles.spoilerLinkTitle}>
              {isVirtual ? 'Ver también las guías con spoilers' : 'Solo guías sin spoilers'} <span aria-hidden="true">→</span>
            </span>
            <span className="t-meta">
              {noSpoilerCount} de {total} guías no revelan nada de la historia.
            </span>
          </Link>
        }
      />

      <div className={`wrap ${styles.indexBody}`}>
        <nav className={styles.chapters} aria-label="Secciones de guías">
          <p className="t-label">Índice</p>
          <ol role="list">
            <li>
              <Link href="/guias" className={styles.chapter} aria-current={!category ? 'page' : undefined}>
                <span className={styles.chapterName}>Todas las guías</span>
                <span className={styles.chapterCount}>{total}</span>
              </Link>
            </li>
            {cats.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/guias/categoria/${c.slug}`}
                  className={styles.chapter}
                  aria-current={category?.slug === c.slug ? 'page' : undefined}
                >
                  <span className={styles.chapterName}>{c.name}</span>
                  <span className={styles.chapterCount}>{c.count || '—'}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <div className={styles.library}>
          {guides.length === 0 ? (
            <EmptyState
              title={MISSION_CATS.includes(category?.slug ?? '') ? 'Guías en preparación' : 'Todavía no hay guías en esta sección'}
              tone="pending"
              action={{ href: '/guias', label: 'Ver todas las guías' }}
            >
              <p>
                No publicamos guías de misiones ni listas de coleccionables hasta haberlas completado y comprobado en partida. Preferimos
                llegar tarde a publicar algo inexacto. Mientras tanto, puedes seguir tu progreso en el{' '}
                <Link href="/mapa" className="link">
                  mapa
                </Link>{' '}
                y con tu{' '}
                <Link href="/herramientas" className="link">
                  checklist personal
                </Link>
                .
              </p>
            </EmptyState>
          ) : (
            <ol role="list" className={styles.guideList}>
              {guides.map((g, i) => (
                <li key={g.id} data-first={i === 0 && !category ? '' : undefined}>
                  <Link href={entryHref('guide', g.slug)} className={styles.guide}>
                    {(g.cover || g.imageAsset) &&
                      (i === 0 && !category ? (
                        <span className={styles.guideCover}>
                          <Cover entry={g} ratio="16 / 9" priority sizes="(min-width: 960px) 60vw, 100vw" />
                        </span>
                      ) : (
                        <span className={styles.guideThumb}>
                          <Cover entry={g} ratio="3 / 2" sizes="220px" credit="none" />
                        </span>
                      ))}
                    <span className={styles.guideMeta}>
                      <span className="t-kicker">{g.category?.name}</span>
                      <SpoilerBadge value={g.spoiler} />
                      <span className="t-meta">{readingMinutes(g.body)} min</span>
                    </span>
                    <span className={`${styles.guideTitle} headline-link`}>{g.title}</span>
                    <span className={styles.guideExcerpt}>{g.excerpt}</span>
                    <span className={styles.guideFoot}>
                      <VerificationBadge value={g.verification} />
                      <span className="t-meta">Actualizada el {formatDate(g.updatedAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </>
  );
}
