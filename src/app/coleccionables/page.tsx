import Link from 'next/link';
import type { Metadata } from 'next';
import { listEntries } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';
import { entryHref } from '@/lib/taxonomy';
import { REGIONS } from '@/lib/leonida';
import type { LocationData } from '@/lib/types';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { VerificationBadge } from '@/components/ui/Badges';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { MarkButton } from '@/components/ui/MarkButton';
import styles from './coleccionables.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Coleccionables de GTA 6: lista, mapa y seguimiento',
  description:
    'Coleccionables de GTA VI organizados por región, con su ubicación en el mapa interactivo y seguimiento de los que ya has recogido.',
  path: '/coleccionables',
  kicker: 'Coleccionables',
});

export default function ColeccionablesPage() {
  const items = listEntries<LocationData>({ type: 'location', category: 'coleccionables', order: 'title' });
  const guides = listEntries({ type: 'guide', category: 'coleccionables' });
  const verified = items.filter((i) => i.verification === 'ingame' || i.verification === 'official');
  const byRegion = REGIONS.map((r) => ({ region: r, items: items.filter((i) => i.data.region === r.slug) })).filter((g) => g.items.length);

  return (
    <>
      <SectionMasthead
        crumbs={[{ name: 'Coleccionables', path: '/coleccionables' }]}
        kicker="Progreso"
        title="Coleccionables"
        lede="Cada coleccionable enlaza a su posición en el mapa y se puede marcar como recogido. Tu progreso se suma al del mapa y al de tu perfil."
        aside={
          <div className="notice">
            <span>
              <strong>{verified.length === 0 ? 'Todavía no hay coleccionables verificados.' : `${verified.length} coleccionables verificados.`}</strong>{' '}
              Solo publicaremos coleccionables comprobados en partida, con su posición y una captura como evidencia. No copiamos listas de otras
              webs.
            </span>
          </div>
        }
      />
      <div className={`wrap ${styles.body}`}>
        {items.length === 0 ? (
          <EmptyState title="Lista en preparación" tone="pending" action={{ href: '/mapa', label: 'Abrir el mapa' }}>
            <p>Estamos verificando las ubicaciones en partida.</p>
          </EmptyState>
        ) : (
          byRegion.map(({ region, items: list }) => (
            <section key={region.slug} className={styles.region} aria-labelledby={`r-${region.slug}`}>
              <h2 id={`r-${region.slug}`} className={styles.regionName}>
                <span className={styles.code}>{region.code}</span> {region.name}
                <span className="t-meta"> · {list.length}</span>
              </h2>
              <ul role="list" className={styles.list}>
                {list.map((c) => (
                  <li key={c.id} className={styles.item}>
                    <Link href={entryHref('location', c.slug)} className={styles.itemLink}>
                      <span className={styles.itemName}>{c.title}</span>
                      <VerificationBadge value={c.verification} />
                      <span className="t-meta">
                        Ver en el mapa <Icon name="arrowUpRight" size={12} />
                      </span>
                    </Link>
                    <MarkButton entryId={c.id} kind="collected" size="sm" />
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
        <section className={styles.region} aria-labelledby="guias-col">
          <h2 id="guias-col" className={styles.regionName}>
            Guías de coleccionables
          </h2>
          {guides.length === 0 ? (
            <p className="t-muted">
              Aún no hay guías publicadas. Mientras tanto, sigue tu progreso en el{' '}
              <Link href="/mapa" className="link">
                mapa
              </Link>
              .
            </p>
          ) : (
            <ul role="list">
              {guides.map((g) => (
                <li key={g.id}>
                  <Link href={entryHref('guide', g.slug)} className="link">
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
