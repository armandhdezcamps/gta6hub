import Link from 'next/link';
import type { Metadata } from 'next';
import { listEntries } from '@/lib/content';
import { collectionJsonLd, pageMetadata } from '@/lib/seo';
import { entryHref } from '@/lib/taxonomy';
import type { CharacterData } from '@/lib/types';
import { Photo } from '@/components/media/Photo';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { JsonLd } from '@/components/ui/JsonLd';
import styles from './personajes.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Personajes de GTA 6: Jason, Lucia y el reparto de Leónida',
  description:
    'Enciclopedia sin spoilers de los personajes de GTA VI: Jason Duval, Lucia Caminos, Cal Hampton, Boobie Ike, Dre’Quan Priest, Real Dimez, Raul Bautista y Brian Heder.',
  path: '/personajes',
  kicker: 'Personajes',
});

export default function PersonajesPage() {
  const all = listEntries<CharacterData>({ type: 'character', order: 'position' });
  const bySlug = new Map(all.map((c) => [c.slug, c]));
  const protagonists = all.filter((c) => c.data.role === 'protagonista');
  const secondary = all.filter((c) => c.data.role !== 'protagonista').sort((a, b) => a.title.localeCompare(b.title, 'es'));
  // Relaciones documentadas: solo las que la ficha declara con su fuente (sin deducir las inversas).
  const relations = all.flatMap((c) =>
    (c.data.relations ?? [])
      .filter((r) => bySlug.has(r.slug))
      .map((r) => ({ from: c, to: bySlug.get(r.slug)!, label: r.label, source: r.source })),
  );

  return (
    <>
      <JsonLd data={collectionJsonLd('Personajes de GTA VI', '/personajes', all)} />
      <SectionMasthead
        crumbs={[{ name: 'Personajes', path: '/personajes' }]}
        kicker="Enciclopedia · Sin spoilers"
        title="Quién es quién en Leónida"
        lede="Fichas basadas en la presentación oficial de Rockstar. Cada dato lleva su fuente y nada revela la historia del juego."
      />

      <section className={`wrap ${styles.duo}`} aria-label="Protagonistas">
        {protagonists.map((c, i) => (
          <Link key={c.id} href={entryHref('character', c.slug)} className={styles.lead} data-side={i % 2 ? 'right' : 'left'}>
            <Photo
              id={c.data.portrait ?? c.imageAsset}
              alt={`${c.title}, imagen oficial de GTA VI`}
              ratio="4 / 3"
              position={c.data.portraitFocus ?? '50% 30%'}
              priority
              sizes="(min-width: 960px) 45vw, 100vw"
              fallback="panel"
              fallbackLink={false}
            />
            <span className={styles.leadCopy}>
              <span className="t-kicker">Protagonista</span>
              <span className={`t-display ${styles.leadName}`}>{c.title}</span>
              <span className={styles.leadExcerpt}>{c.excerpt}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="wrap section" aria-labelledby="reparto" style={{ paddingTop: 0 }}>
        <h2 id="reparto" className={`t-label ${styles.indexHead}`}>
          Reparto · {secondary.length} personajes presentados por Rockstar
        </h2>
        <ol role="list" className={styles.cast}>
          {secondary.map((c) => (
            <li key={c.id}>
              <Link href={entryHref('character', c.slug)} className={styles.castCard}>
                <Photo
                  id={c.data.portrait ?? c.imageAsset}
                  alt={`${c.title}, imagen oficial de GTA VI`}
                  ratio="3 / 4"
                  position={c.data.portraitFocus ?? '50% 22%'}
                  sizes="(min-width: 1080px) 30vw, 50vw"
                  credit="none"
                  fallback="panel"
                  fallbackLink={false}
                />
                <span className={styles.castName}>{c.title}</span>
                {c.data.affiliation && <span className={styles.rowAff}>{c.data.affiliation}</span>}
                <span className={styles.rowExcerpt}>{c.excerpt}</span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="t-meta" style={{ marginTop: 'var(--s-5)' }}>
          Retratos: material oficial de Rockstar Games
        </p>
      </section>

      {relations.length > 0 && (
        <section className="surface-night section" aria-labelledby="relaciones">
          <div className="wrap">
            <div className={styles.graphHead}>
              <h2 id="relaciones" className="t-h1">
                Relaciones documentadas
              </h2>
              <p className="t-muted">Solo vínculos que Rockstar ha descrito. Ninguna deducción ni teoría.</p>
            </div>
            <table className={styles.relTable}>
              <caption className="sr-only">Relaciones entre personajes con su fuente</caption>
              <thead>
                <tr>
                  <th scope="col">Personaje</th>
                  <th scope="col">Relación</th>
                  <th scope="col">Con</th>
                  <th scope="col">Fuente</th>
                </tr>
              </thead>
              <tbody>
                {relations.map((r, i) => (
                  <tr key={i}>
                    <td>
                      <Link href={entryHref('character', r.from.slug)} className={styles.relName}>
                        {r.from.title}
                      </Link>
                    </td>
                    <td>{r.label}</td>
                    <td>
                      <Link href={entryHref('character', r.to.slug)} className={styles.relName}>
                        {r.to.title}
                      </Link>
                    </td>
                    <td className={styles.relSource}>{r.source ?? 'Sin fuente: pendiente'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
