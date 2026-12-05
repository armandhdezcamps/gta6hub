import Link from 'next/link';
import type { Metadata } from 'next';
import { countEntries, getCategories, listEntries } from '@/lib/content';
import { collectionJsonLd, pageMetadata } from '@/lib/seo';
import { formatDate } from '@/lib/format';
import { entryHref, VERIFICATION_META } from '@/lib/taxonomy';
import { VERIFICATIONS, type SecretData, type Verification } from '@/lib/types';
import { Cover } from '@/components/editorial/Cover';
import { FilterBar } from '@/components/editorial/FilterBar';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { SpoilerBadge, VerificationBadge } from '@/components/ui/Badges';
import { EmptyState } from '@/components/ui/EmptyState';
import { JsonLd } from '@/components/ui/JsonLd';
import styles from './secretos.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Secretos de GTA 6: easter eggs, curiosidades y teorías verificadas',
  description:
    'Archivo de secretos y descubrimientos de GTA VI, cada uno con imagen, localización, fecha, fuente y nivel de verificación: oficial, verificado en el juego, comunidad, teoría o pendiente.',
  path: '/secretos',
  kicker: 'Secretos',
});

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function SecretosPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const estado = typeof sp.estado === 'string' && (VERIFICATIONS as readonly string[]).includes(sp.estado) ? (sp.estado as Verification) : undefined;
  const tipo = typeof sp.tipo === 'string' ? sp.tipo : undefined;
  const cats = getCategories('secret');
  const items = listEntries<SecretData>({ type: 'secret', verification: estado, category: tipo });
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    Object.entries({ estado, tipo, ...patch }).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `/secretos?${s}` : '/secretos';
  };

  return (
    <>
      <JsonLd data={collectionJsonLd('Secretos de GTA VI', '/secretos', items)} />
      <SectionMasthead
        crumbs={[{ name: 'Secretos', path: '/secretos' }]}
        kicker="Archivo de expedientes"
        title="Secretos y teorías"
        lede="Easter eggs, curiosidades, referencias y misterios de Leónida. La etiqueta de cada expediente dice cuánto sabemos de verdad."
        aside={
          <dl className={styles.legend}>
            {VERIFICATIONS.map((v) => (
              <div key={v}>
                <dt>
                  <VerificationBadge value={v} long />
                </dt>
                <dd>{VERIFICATION_META[v].description}</dd>
              </div>
            ))}
          </dl>
        }
      >
        <div className={styles.filters}>
          <FilterBar
            label="Estado"
            items={[
              { href: qs({ estado: undefined }), label: 'Todos los estados', count: countEntries({ type: 'secret' }), active: !estado },
              ...VERIFICATIONS.map((v) => ({
                href: qs({ estado: v }),
                label: VERIFICATION_META[v].short,
                count: countEntries({ type: 'secret', verification: v }),
                active: estado === v,
              })),
            ]}
          />
          <FilterBar
            label="Tipo"
            items={[
              { href: qs({ tipo: undefined }), label: 'Todos los tipos', active: !tipo },
              ...cats.map((c) => ({ href: qs({ tipo: c.slug }), label: c.name, count: c.count, active: tipo === c.slug })),
            ]}
          />
        </div>
      </SectionMasthead>

      <div className={`wrap ${styles.body}`}>
        {items.length === 0 ? (
          <EmptyState title="No hay expedientes con estos filtros" action={{ href: '/secretos', label: 'Ver todo el archivo' }}>
            <p>
              ¿Has encontrado algo? Compártelo en{' '}
              <Link href="/comunidad/nuevo" className="link">
                Comunidad
              </Link>{' '}
              como descubrimiento. Si varios jugadores lo reproducen, lo revisamos y lo archivamos aquí.
            </p>
          </EmptyState>
        ) : (
          <ol role="list" className={styles.files}>
            {items.map((s) => (
              <li key={s.id}>
                <Link href={entryHref('secret', s.slug)} className={styles.file} data-v={s.verification}>
                  {s.spoiler !== 'major' && <Cover entry={s} ratio="16 / 9" sizes="(min-width: 960px) 45vw, 100vw" />}
                  <span className={styles.fileMeta}>
                    <span className={styles.fileNum}>{s.data.caseNumber}</span>
                    <span className="t-meta">{s.category?.name}</span>
                  </span>
                  <span className={`${styles.fileTitle} headline-link`}>{s.title}</span>
                  <span className={styles.fileExcerpt}>{s.excerpt}</span>
                  {(s.data.location || s.data.discoveredAt) && (
                    <span className="t-meta">
                      {[s.data.location, s.data.discoveredAt && `Documentado el ${formatDate(s.data.discoveredAt)}`].filter(Boolean).join(' · ')}
                    </span>
                  )}
                  <span className={styles.fileStatus}>
                    <VerificationBadge value={s.verification} long />
                    {s.spoiler !== 'none' && <SpoilerBadge value={s.spoiler} />}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
