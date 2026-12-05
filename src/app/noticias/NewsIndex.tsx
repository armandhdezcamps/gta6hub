import { notFound } from 'next/navigation';
import Link from 'next/link';
import { countEntries, getCategories, listEntries } from '@/lib/content';
import { formatDate, formatDayMonth } from '@/lib/format';
import { entryHref } from '@/lib/taxonomy';
import { collectionJsonLd } from '@/lib/seo';
import { Cover } from '@/components/editorial/Cover';
import { FilterBar } from '@/components/editorial/FilterBar';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { VerificationBadge } from '@/components/ui/Badges';
import { EmptyState } from '@/components/ui/EmptyState';
import { JsonLd } from '@/components/ui/JsonLd';
import { Pagination } from '@/components/ui/Pagination';
import styles from './news.module.css';

const PER_PAGE = 12;

export function NewsIndex({ category, page }: { category?: { slug: string; name: string; description: string }; page: number }) {
  const cats = getCategories('news');
  const total = countEntries({ type: 'news', category: category?.slug });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  if (page > pages) notFound();
  const items = listEntries({ type: 'news', category: category?.slug, limit: PER_PAGE, offset: (page - 1) * PER_PAGE });
  const showLead = page === 1 && items.length > 0;
  const lead = showLead ? items[0] : null;
  const rest = showLead ? items.slice(1) : items;
  const path = category ? `/noticias/categoria/${category.slug}` : '/noticias';
  const dateline = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }).format(new Date());

  // Agrupar por mes para la línea temporal.
  const groups = new Map<string, typeof rest>();
  for (const n of rest) {
    const d = formatDayMonth(n.publishedAt ?? n.createdAt);
    const key = `${d.month} ${d.year}`;
    groups.set(key, [...(groups.get(key) ?? []), n]);
  }

  return (
    <>
      <JsonLd data={collectionJsonLd(category ? `Noticias: ${category.name}` : 'Noticias de GTA VI', path, items)} />
      <SectionMasthead
        crumbs={category ? [{ name: 'Noticias', path: '/noticias' }, { name: category.name, path }] : [{ name: 'Noticias', path }]}
        kicker={category ? `Noticias · ${category.name}` : 'Actualidad de GTA VI'}
        title={category ? category.name : 'Noticias'}
        lede={
          category
            ? category.description
            : 'Comunicados oficiales, actualizaciones y análisis. Cada pieza enlaza su fuente y distingue lo confirmado de lo que no lo está.'
        }
        aside={
          <p className={styles.dateline}>
            <span className={styles.datelineDay}>{dateline}</span>
            <span className="t-meta">
              {total} {total === 1 ? 'pieza' : 'piezas'} · todas con fuente enlazada
            </span>
          </p>
        }
      >
        <FilterBar
          label="Sección"
          items={[
            { href: '/noticias', label: 'Todo', count: countEntries({ type: 'news' }), active: !category },
            ...cats.map((c) => ({ href: `/noticias/categoria/${c.slug}`, label: c.name, count: c.count, active: category?.slug === c.slug })),
          ]}
        />
      </SectionMasthead>

      <div className={`wrap ${styles.indexBody}`}>
        {items.length === 0 && (
          <EmptyState
            title={category?.slug === 'actualizaciones' ? 'Sin parches documentados por ahora' : 'No hay noticias en esta sección'}
            tone="pending"
            action={{ href: '/noticias', label: 'Ver todas las noticias' }}
          >
            {category?.slug === 'actualizaciones' ? (
              <p>
                A {formatDate(new Date().toISOString())} no hemos encontrado notas de parche oficiales de Rockstar para GTA VI. Cuando se publique
                una actualización, la recogeremos aquí con sus notas y su fuente.
              </p>
            ) : (
              <p>Cuando publiquemos piezas en esta categoría, aparecerán aquí.</p>
            )}
          </EmptyState>
        )}

        {lead && (
          <article className={styles.lead}>
            <Link href={entryHref('news', lead.slug)} className={styles.leadLink}>
              <Cover entry={lead} ratio="21 / 9" priority sizes="100vw" />
              <div className={styles.leadCopy}>
                <div className={styles.leadMeta}>
                  <p className="t-kicker">{lead.kicker || lead.category?.name}</p>
                  <time className="t-meta" dateTime={lead.publishedAt ?? undefined}>
                    {formatDate(lead.publishedAt)}
                  </time>
                  <VerificationBadge value={lead.verification} />
                </div>
                <h2 className={`t-h1 ${styles.leadTitle}`}>
                  <span className="headline-link">{lead.title}</span>
                </h2>
                <p className={styles.leadExcerpt}>{lead.excerpt}</p>
              </div>
            </Link>
          </article>
        )}

        {[...groups.entries()].map(([month, list]) => (
          <section key={month} className={styles.month} aria-label={month}>
            <h2 className={styles.monthLabel}>{month}</h2>
            <ol role="list" className={styles.timeline}>
              {list.map((n) => {
                const d = formatDayMonth(n.publishedAt ?? n.createdAt);
                return (
                  <li key={n.id}>
                    <Link href={entryHref('news', n.slug)} className={styles.item}>
                      <span className={styles.itemDay}>{d.day}</span>
                      <span className={styles.itemBody}>
                        <span className={styles.itemMeta}>
                          <span className="t-kicker">{n.category?.name}</span>
                          <VerificationBadge value={n.verification} />
                        </span>
                        <span className={`${styles.itemTitle} headline-link`}>{n.title}</span>
                        <span className={styles.itemExcerpt}>{n.excerpt}</span>
                      </span>
                      <span className={styles.itemThumb}>
                        <Cover entry={n} ratio="3 / 2" sizes="240px" credit="none" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}

        {rest.some((n) => n.imageAsset) && <p className="t-meta">Imágenes del archivo: Rockstar Games</p>}
        <Pagination page={page} pages={pages} base={path} />
      </div>
    </>
  );
}
