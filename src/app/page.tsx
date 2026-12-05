import Link from 'next/link';
import type { Metadata } from 'next';
import { getCategories, listEntries, mostRead } from '@/lib/content';
import { listPosts } from '@/lib/community';
import { getCurrentUser } from '@/lib/auth';
import { getAsset, isDisplayable } from '@/lib/assets';
import { formatDate, formatDayMonth, relativeTime } from '@/lib/format';
import { REGIONS } from '@/lib/leonida';
import { entryHref, POST_KINDS, TYPE_LABELS, VERIFICATION_META } from '@/lib/taxonomy';
import { readingMinutes } from '@/lib/markdown';
import { websiteJsonLd } from '@/lib/seo';
import { VERIFICATIONS, type CharacterData, type LocationData, type SecretData, type VehicleData } from '@/lib/types';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Cover } from '@/components/editorial/Cover';
import { Photo } from '@/components/media/Photo';
import { SpoilerBadge, VerificationBadge } from '@/components/ui/Badges';
import { Icon } from '@/components/ui/Icon';
import { JsonLd } from '@/components/ui/JsonLd';
import styles from './home.module.css';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

/** Portada: ilustración oficial (Rockstar). En móvil, el encuadre vertical del mismo motivo. */
const HERO = { desktop: 'jason-and-lucia-beach-ultrawide', mobile: 'jason-and-lucia-beach-phone' };

/** Selección fija de capturas oficiales por región (sin aleatoriedad: la portada debe ser estable). */
const GALLERY: { id: string; region: string; caption: string }[] = [
  { id: 'vice-city-11', region: 'vice-city', caption: 'Vice City' },
  { id: 'leonida-keys-05', region: 'leonida-keys', caption: 'Leonida Keys' },
  { id: 'grassrivers-02', region: 'grassrivers', caption: 'Grassrivers' },
  { id: 'mount-kalaga-01', region: 'mount-kalaga', caption: 'Mount Kalaga' },
  { id: 'port-gellhorn-01', region: 'port-gellhorn', caption: 'Port Gellhorn' },
  { id: 'ambrosia-02', region: 'ambrosia', caption: 'Ambrosia' },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const lead = listEntries({ type: 'news', featured: true, limit: 1 })[0] ?? listEntries({ type: 'news', limit: 1 })[0];
  const headlines = listEntries({ type: 'news', limit: 4, excludeIds: lead ? [lead.id] : [] });
  const guides = listEntries({ type: 'guide', limit: 3, order: 'position' });
  const guideCats = getCategories('guide');
  const characters = listEntries<CharacterData>({ type: 'character', order: 'position', limit: 8 });
  const secrets = listEntries<SecretData>({ type: 'secret', limit: 4 });
  const locations = listEntries<LocationData>({ type: 'location', limit: 1000 });
  const regions = REGIONS.map((r) => locations.find((l) => l.slug === r.slug)).filter((r): r is NonNullable<typeof r> => !!r);
  const vehicles = listEntries<VehicleData>({ type: 'vehicle', order: 'title', limit: 8 });
  const posts = listPosts({ sort: 'top', limit: 5, viewerId: user?.id });
  const { entries: popular, byViews } = mostRead(5);
  const today = new Date().toISOString();
  const heroVisible = isDisplayable(getAsset(HERO.desktop));
  const mapVisible = isDisplayable(getAsset('leonida-map-poster'));
  const gallery = GALLERY.filter((g) => isDisplayable(getAsset(g.id)));
  const [featuredGuide, ...otherGuides] = guides;

  return (
    <>
      <JsonLd data={websiteJsonLd()} />

      {/* ============ PORTADA ============ */}
      <section className={styles.cover} data-photo={heroVisible ? '' : undefined} aria-labelledby="hero-title">
        {heroVisible && (
          <Photo
            id={HERO.desktop}
            mobileId={HERO.mobile}
            mobileMedia="(max-aspect-ratio: 1/1)"
            alt="Jason y Lucia abrazados junto al mar, ilustración oficial de Rockstar Games"
            priority
            sizes="(min-aspect-ratio: 1/1) 130vw, 100vw"
            ratio="auto"
            position="64% 30%"
            credit="none"
            className={styles.coverPhoto}
          />
        )}
        {heroVisible && <p className={styles.coverCredit}>Ilustración oficial · Imagen: Rockstar Games</p>}
        <div className={`wrap ${styles.coverInner}`}>
          <p className={styles.coverDateline}>
            <span>Edición del {formatDate(today)}</span>
            <span aria-hidden="true">/</span>
            <span>GTA VI · PS5 y Xbox Series X|S</span>
          </p>
          <h1 id="hero-title" className={styles.coverTitle}>
            Leónida,
            <span className={styles.coverTitleSoft}> a fondo.</span>
          </h1>
          <p className={styles.coverLead}>
            El mapa oficial del estado, las guías y el contexto para recorrerlo. Cada dato con su fuente y su nivel de verificación.
          </p>
          <div className={styles.coverActions}>
            <Link href="/mapa" className="btn btn--primary">
              Abrir el mapa oficial <Icon name="arrowRight" size={16} />
            </Link>
            <Link href="/guias/gta-vi-sin-spoilers-antes-de-empezar" className={`btn ${styles.coverGhost}`}>
              Lo esencial, sin spoilers
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.factsBand}>
        <dl className={`wrap ${styles.facts}`}>
          <div>
            <dt>A la venta</dt>
            <dd>19 de noviembre de 2026</dd>
          </div>
          <div>
            <dt>Protagonistas</dt>
            <dd>Jason Duval · Lucia Caminos</dd>
          </div>
          <div>
            <dt>En el mapa</dt>
            <dd>{locations.length} lugares rotulados</dd>
          </div>
          <div>
            <dt>Versión de PC</dt>
            <dd>Sin fecha oficial</dd>
          </div>
        </dl>
      </div>

      {/* ============ ACTUALIDAD ============ */}
      {lead && (
        <section className="section" aria-labelledby="actualidad">
          <div className="wrap">
            <header className={styles.sectionHead}>
              <h2 id="actualidad" className="t-label">
                Actualidad
              </h2>
              <Link href="/noticias" className="link-arrow">
                Todas las noticias <Icon name="arrowRight" size={14} />
              </Link>
            </header>
            <div className={styles.newsGrid}>
              <article>
                <Link href={entryHref('news', lead.slug)} className={styles.leadLink}>
                  <Cover entry={lead} ratio="16 / 9" sizes="(min-width: 1080px) 58vw, 100vw" />
                  <div className={styles.leadBody}>
                    <p className="t-kicker t-kicker--accent">{lead.kicker || lead.category?.name}</p>
                    <h3 className={`t-h1 ${styles.leadTitle}`}>
                      <span className="headline-link">{lead.title}</span>
                    </h3>
                    <p className={styles.leadExcerpt}>{lead.excerpt}</p>
                    <p className={styles.metaRow}>
                      <time dateTime={lead.publishedAt ?? undefined} className="t-meta">
                        {formatDate(lead.publishedAt)}
                      </time>
                      <VerificationBadge value={lead.verification} />
                    </p>
                  </div>
                </Link>
              </article>
              <ol role="list" className={styles.headlines}>
                {headlines.map((n) => {
                  const d = formatDayMonth(n.publishedAt ?? n.createdAt);
                  return (
                    <li key={n.id}>
                      <Link href={entryHref('news', n.slug)} className={styles.headline}>
                        <span className={styles.headlineThumb}>
                          <Cover entry={n} ratio="1 / 1" sizes="96px" credit="none" />
                        </span>
                        <span className={styles.headlineText}>
                          <span className={styles.headlineKicker}>
                            {d.day} {d.month} · {n.category?.name}
                          </span>
                          <span className="headline-link">{n.title}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
            <p className={`t-meta ${styles.sectionCredit}`}>Imágenes de las noticias: Rockstar Games</p>
          </div>
        </section>
      )}

      {/* ============ ATLAS: el mapa oficial ============ */}
      <section className={`surface-night ${styles.atlas}`} aria-labelledby="atlas-band">
        <div className={`wrap ${styles.atlasGrid}`}>
          <Link href="/mapa" className={styles.atlasMap} aria-label="Abrir el mapa oficial de Leónida">
            {mapVisible ? (
              <Photo
                id="leonida-map-poster"
                alt="Mapa oficial de Leónida publicado por Rockstar Games"
                ratio="4 / 5"
                position="62% 52%"
                sizes="(min-width: 1080px) 46vw, 100vw"
              />
            ) : (
              <span className={styles.atlasPlaceholder}>Mapa oficial · pendiente de permisos</span>
            )}
            <span className={styles.atlasCta}>
              Explorar <Icon name="arrowUpRight" size={16} />
            </span>
          </Link>
          <div className={styles.atlasCopy}>
            <p className="t-label">Atlas</p>
            <h2 id="atlas-band" className={`t-display ${styles.atlasTitle}`}>
              El mapa oficial, navegable.
            </h2>
            <p className="t-lead">
              El póster de Rockstar a máxima resolución, con {locations.length} lugares rotulados y su cuadrícula. Marca lo que visitas y sigue tu
              progreso.
            </p>
            <ol role="list" className={styles.regionIndex}>
              {regions.map((r) => (
                <li key={r.id}>
                  <Link href={entryHref('location', r.slug)} className={styles.regionRow}>
                    <span className={styles.regionName}>{r.title}</span>
                    <span className={styles.regionRef}>{r.data.grid ?? '—'}</span>
                    <Icon name="arrowUpRight" size={18} className={styles.regionArrow} />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ============ GALERÍA ============ */}
      {gallery.length >= 4 && (
        <section className="section" aria-labelledby="galeria">
          <div className="wrap">
            <header className={styles.sectionHead}>
              <h2 id="galeria" className="t-label">
                Leónida en imágenes
              </h2>
              <a href="https://www.rockstargames.com/VI/media" target="_blank" rel="noopener noreferrer" className="link-arrow">
                Galería oficial <Icon name="external" size={14} />
              </a>
            </header>
            <ul role="list" className={styles.gallery} data-count={gallery.length}>
              {gallery.map((g) => (
                <li key={g.id} className={styles.galleryItem}>
                  <Link href={`/mapa/${g.region}`} className={styles.galleryLink}>
                    <Photo
                      id={g.id}
                      alt={`${g.caption}, captura oficial de GTA VI`}
                      ratio="auto"
                      sizes="(min-width: 1080px) 40vw, 100vw"
                      credit="none"
                      className={styles.galleryPhoto}
                    />
                    <span className={styles.galleryCaption}>
                      {g.caption} <Icon name="arrowUpRight" size={14} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className={`t-meta ${styles.galleryCredit}`}>Capturas oficiales de GTA VI · Imágenes: Rockstar Games</p>
          </div>
        </section>
      )}

      {/* ============ GUÍAS ============ */}
      <section className={`section ${styles.guidesSection}`} aria-labelledby="guias">
        <div className="wrap">
          <header className={styles.sectionHead}>
            <h2 id="guias" className="t-label">
              Guías
            </h2>
            <Link href="/guias" className="link-arrow">
              Todas las guías <Icon name="arrowRight" size={14} />
            </Link>
          </header>
          <div className={styles.guidesGrid}>
            {featuredGuide && (
              <article>
                <Link href={entryHref('guide', featuredGuide.slug)} className={styles.guideFeatureLink}>
                  <Cover entry={featuredGuide} ratio="3 / 2" sizes="(min-width: 1080px) 46vw, 100vw" />
                  <div className={styles.guideFeatureBody}>
                    <div className="cluster" style={{ ['--cluster' as string]: '1rem' }}>
                      <SpoilerBadge value={featuredGuide.spoiler} />
                      <span className="t-meta">{readingMinutes(featuredGuide.body)} min de lectura</span>
                    </div>
                    <h3 className={`t-h1 ${styles.guideFeatureTitle}`}>
                      <span className="headline-link">{featuredGuide.title}</span>
                    </h3>
                    <p className="t-muted">{featuredGuide.excerpt}</p>
                  </div>
                </Link>
              </article>
            )}
            <div className={styles.guideSide}>
              <ul role="list" className={styles.guideList}>
                {otherGuides.map((g) => (
                  <li key={g.id}>
                    <Link href={entryHref('guide', g.slug)} className={styles.guideItem}>
                      <span className={styles.guideThumb}>
                        <Cover entry={g} ratio="4 / 3" sizes="160px" credit="none" />
                      </span>
                      <span className={styles.guideItemBody}>
                        <span className="t-kicker">{g.category?.name}</span>
                        <span className="t-h3 headline-link">{g.title}</span>
                        <span className={styles.guideItemMeta}>
                          <SpoilerBadge value={g.spoiler} />
                          <span className="t-meta">{readingMinutes(g.body)} min</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div>
                <p className="t-label">Índice de secciones</p>
                <ol role="list" className={styles.toc}>
                  {guideCats.map((c) => (
                    <li key={c.id}>
                      <Link href={`/guias/categoria/${c.slug}`} className={styles.tocRow}>
                        <span className={styles.tocName}>{c.name}</span>
                        <span className={styles.tocDots} aria-hidden="true" />
                        <span className={styles.tocCount}>{c.count > 0 ? c.count : 'En preparación'}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PERSONAJES ============ */}
      <section className={`section ${styles.peopleSection}`} aria-labelledby="personajes">
        <div className="wrap">
          <header className={styles.sectionHead}>
            <h2 id="personajes" className="t-label">
              Quién es quién
            </h2>
            <Link href="/personajes" className="link-arrow">
              Enciclopedia de personajes <Icon name="arrowRight" size={14} />
            </Link>
          </header>
        </div>
        <div className={`scroll-x ${styles.peopleRail}`} tabIndex={0} aria-label="Personajes, desliza para ver más">
          {characters.map((c) => (
            <Link key={c.id} href={entryHref('character', c.slug)} className={styles.person} data-role={c.data.role}>
              <Photo
                id={c.data.portrait ?? c.imageAsset}
                alt={`${c.title}, imagen oficial de GTA VI`}
                ratio="3 / 4"
                position={c.data.portraitFocus ?? '50% 22%'}
                sizes="(min-width: 760px) 300px, 60vw"
                credit="none"
                fallback="panel"
                fallbackLink={false}
              />
              <span className={styles.personName}>{c.title}</span>
              <span className={styles.personRole}>{c.excerpt}</span>
            </Link>
          ))}
        </div>
        <p className={`wrap t-meta ${styles.peopleCredit}`}>Retratos: material oficial de Rockstar Games</p>
      </section>

      {/* ============ GARAJE ============ */}
      {vehicles.length > 0 && (
        <section className={`surface-paper ${styles.garage}`} aria-labelledby="garaje">
          <div className={`wrap ${styles.garageGrid}`}>
            <div className={styles.garageCopy}>
              <p className="t-label">Garaje</p>
              <h2 id="garaje" className={`t-display ${styles.garageTitle}`}>
                Solo vehículos con nombre oficial.
              </h2>
              <p className={styles.garageText}>
                {vehicles.length} modelos identificados por Rockstar en sus pies de foto y anuncios. Las estadísticas quedan pendientes hasta que las
                midamos en partida: aquí no se inventan.
              </p>
              <Link href="/garaje" className="btn btn--primary">
                Abrir el garaje
              </Link>
            </div>
            <ol role="list" className={styles.vehicleIndex}>
              {vehicles.map((v) => (
                <li key={v.id}>
                  <Link href={entryHref('vehicle', v.slug)} className={styles.vehicleRow}>
                    <span className={styles.vehicleMaker}>{v.data.manufacturer ?? v.category?.name}</span>
                    <span className={styles.vehicleName}>{v.title}</span>
                    <span className={styles.vehicleEdition}>{v.data.edition ?? v.category?.name}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ============ DESCUBRIMIENTOS ============ */}
      <section className="section" aria-labelledby="secretos">
        <div className="wrap">
          <header className={styles.sectionHead}>
            <h2 id="secretos" className="t-label">
              Descubrimientos
            </h2>
            <Link href="/secretos" className="link-arrow">
              Archivo completo <Icon name="arrowRight" size={14} />
            </Link>
          </header>
          <div className={styles.secretsGrid}>
            <div className={styles.secretsIntro}>
              <h3 className={`t-h2 ${styles.secretsTitle}`}>Cinco niveles de verificación. Ninguna teoría disfrazada de hecho.</h3>
              <ul role="list" className={styles.legend}>
                {VERIFICATIONS.map((v) => (
                  <li key={v}>
                    <VerificationBadge value={v} long />
                    <span className="t-small t-subtle">{VERIFICATION_META[v].description}</span>
                  </li>
                ))}
              </ul>
            </div>
            <ol role="list" className={styles.cases}>
              {secrets.map((s) => (
                <li key={s.id}>
                  <Link href={entryHref('secret', s.slug)} className={styles.case}>
                    <span className={styles.caseThumb}>
                      <Cover entry={s} ratio="4 / 3" sizes="140px" credit="none" />
                    </span>
                    <span className={styles.caseBody}>
                      <span className={styles.caseNum}>{s.data.caseNumber}</span>
                      <span className={`${styles.caseTitle} headline-link`}>{s.title}</span>
                      <VerificationBadge value={s.verification} />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ============ COMUNIDAD + SELECCIÓN ============ */}
      <section className={`section ${styles.lastSection}`} aria-label="Comunidad y lo más leído">
        <div className={`wrap ${styles.lastGrid}`}>
          <div>
            <header className={styles.sectionHead}>
              <h2 className="t-label">Desde la comunidad</h2>
              <Link href="/comunidad" className="link-arrow">
                Ir a comunidad <Icon name="arrowRight" size={14} />
              </Link>
            </header>
            {posts.length > 0 ? (
              <ul role="list" className={styles.posts}>
                {posts.map((p) => (
                  <li key={p.id}>
                    <Link href={`/comunidad/${p.id}`} className={styles.post}>
                      <span className={styles.postScore}>
                        <span className="t-num">{p.score}</span>
                        <span className="t-meta">votos</span>
                      </span>
                      <span>
                        <span className="t-kicker">{POST_KINDS[p.kind].label}</span>
                        <span className={styles.postTitle}>{p.title}</span>
                        <span className="t-meta">
                          {p.username} · {relativeTime(p.createdAt)} · {p.commentCount} comentarios
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.communityEmpty}>
                <BrandLogo variant="avatar" height={56} decorative />
                <p className="t-h2">La conversación está por empezar.</p>
                <p className="t-muted">
                  Comparte un descubrimiento, plantea una teoría o pregunta lo que no encuentres. Moderamos para que la información sea fiable y los
                  spoilers vayan avisados.
                </p>
                <Link href={user ? '/comunidad/nuevo' : '/registro?next=/comunidad/nuevo'} className="btn">
                  {user ? 'Publicar el primer descubrimiento' : 'Crea una cuenta para publicar'}
                </Link>
              </div>
            )}
          </div>
          <aside aria-labelledby="mas-leido">
            <header className={styles.sectionHead}>
              <h2 id="mas-leido" className="t-label">
                {byViews ? 'Lo más leído' : 'Selección de la redacción'}
              </h2>
            </header>
            <ol role="list">
              {popular.map((e, i) => (
                <li key={e.id}>
                  <Link href={entryHref(e.type, e.slug)} className={styles.popularRow}>
                    <span className={styles.popularNum}>{String(i + 1).padStart(2, '0')}</span>
                    <span>
                      <span className="t-meta">{TYPE_LABELS[e.type].singular}</span>
                      <span className={`${styles.popularTitle} headline-link`}>{e.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>
    </>
  );
}
