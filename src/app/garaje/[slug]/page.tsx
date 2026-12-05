import Link from 'next/link';
import type { Metadata } from 'next';
import { getEntry, listEntries, relatedEntries } from '@/lib/content';
import { loadEntry } from '@/lib/page-data';
import { renderMarkdown } from '@/lib/markdown';
import { entryMetadata } from '@/lib/seo';
import { formatDate } from '@/lib/format';
import { entryHref } from '@/lib/taxonomy';
import type { VehicleData } from '@/lib/types';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Cover } from '@/components/editorial/Cover';
import { hasMeasuredStats, StatBars } from '@/components/editorial/StatBars';
import { PreviewBanner } from '@/components/editorial/PreviewBanner';
import { Sources } from '@/components/editorial/Sources';
import { CompareToggle } from '@/components/garage/CompareToggle';
import { CompareTray } from '@/components/garage/CompareTray';
import { VerificationBadge } from '@/components/ui/Badges';
import { MarkButton } from '@/components/ui/MarkButton';
import styles from '../garaje.module.css';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getEntry('vehicle', (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

const TYPE_NAMES: Record<NonNullable<VehicleData['vehicleType']>, string> = {
  car: 'Coche',
  motorcycle: 'Motocicleta',
  boat: 'Embarcación',
  aircraft: 'Aeronave',
  utility: 'Utilitario',
  other: 'Otro',
};

export default async function VehiclePage({ params }: Props) {
  const { slug } = await params;
  const { entry, preview } = await loadEntry<VehicleData>('vehicle', slug);
  const d = entry.data;
  const { html } = renderMarkdown(entry.body);
  const related = relatedEntries(entry, 3);
  const all = listEntries({ type: 'vehicle' });
  const path = entryHref('vehicle', entry.slug);
  const measured = hasMeasuredStats(d.stats);
  const hasImage = !!(entry.cover || entry.imageAsset);
  const source = entry.sources[0];

  return (
    <div className="surface-paper">
      {preview && <PreviewBanner id={entry.id} status={entry.status} />}
      <article className={`wrap ${styles.sheet}`}>
        <Breadcrumbs
          items={[
            { name: 'Garaje', path: '/garaje' },
            ...(entry.category ? [{ name: entry.category.name, path: `/garaje?categoria=${entry.category.slug}` }] : []),
            { name: entry.title, path },
          ]}
        />
        <header className={styles.sheetHead}>
          <div className="stack">
            <p className="t-kicker">
              {entry.category?.name}
              {d.edition ? ` · ${d.edition}` : ''}
            </p>
            <h1 className={`t-display ${styles.sheetTitle}`}>{entry.title}</h1>
          </div>
          <div className="stack" style={{ justifySelf: 'end' }}>
            <VerificationBadge value={entry.verification} long />
            <div className="cluster">
              <CompareToggle slug={entry.slug} />
              <MarkButton entryId={entry.id} kind="favorite" size="sm" />
            </div>
          </div>
        </header>

        <div style={{ marginTop: 'var(--s-6)' }}>
          {hasImage ? (
            <Cover entry={entry} ratio="21 / 9" priority showCredit sizes="100vw" fallback="panel" />
          ) : (
            <div className={styles.pendingNote}>
              <p className="t-label">Imagen pendiente</p>
              <p className="t-small t-muted">
                La foto oficial de este vehículo está en la galería de Rockstar{source?.label?.includes('—') ? ` («${source.label.split('—')[1].trim()}»)` : ''},
                que no forma parte de los recursos con los que trabaja esta redacción. No usamos imágenes de otras webs sin permiso.
              </p>
              {source?.url && (
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="link-arrow">
                  Ver la galería oficial ↗
                </a>
              )}
            </div>
          )}
        </div>

        <div className={styles.sheetBody}>
          <div className="stack" style={{ ['--stack' as string]: '2.5rem' }}>
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
            <Sources sources={entry.sources} updatedAt={entry.updatedAt} verification={entry.verification} surface="light" />
          </div>
          <aside className={styles.specs} aria-label="Ficha técnica">
            <section className="stack">
              <p className="t-label">Rendimiento · escala 0 a 10</p>
              <StatBars stats={d.stats} />
              <p className="t-small t-subtle">
                {measured
                  ? `${d.statsScale ?? 'Escala de la redacción'}. ${d.statsConditions ?? ''}`
                  : 'Sin datos oficiales ni mediciones propias todavía. Cuando midamos el vehículo en partida publicaremos la escala y las condiciones de la prueba.'}
              </p>
            </section>
            <dl className={styles.specTable}>
              <div>
                <dt>Fabricante</dt>
                <dd>{d.manufacturer ?? 'Por confirmar'}</dd>
              </div>
              <div>
                <dt>Tipo</dt>
                <dd>{d.vehicleType ? TYPE_NAMES[d.vehicleType] : (entry.category?.name ?? '—')}</dd>
              </div>
              <div>
                <dt>Edición</dt>
                <dd>{d.edition ?? 'Juego base o sin confirmar'}</dd>
              </div>
              <div>
                <dt>Cómo conseguirlo</dt>
                <dd>{d.obtain ?? 'Pendiente de verificar'}</dd>
              </div>
              <div>
                <dt>Pie de foto oficial</dt>
                <dd>{d.officialCaption ?? '—'}</dd>
              </div>
              <div>
                <dt>Ficha actualizada</dt>
                <dd>{formatDate(entry.updatedAt, 'short')}</dd>
              </div>
            </dl>
            {related.length > 0 && (
              <section className="stack" style={{ ['--stack' as string]: '0.5rem' }}>
                <p className="t-label">Misma categoría</p>
                {related.map((r) => (
                  <Link key={r.id} href={entryHref('vehicle', r.slug)} className="link" style={{ display: 'block', fontWeight: 600 }}>
                    {r.title}
                  </Link>
                ))}
              </section>
            )}
          </aside>
        </div>
      </article>
      <CompareTray names={Object.fromEntries(all.map((v) => [v.slug, v.title]))} />
    </div>
  );
}
