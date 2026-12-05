'use client';

import 'leaflet/dist/leaflet.css';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LatLngBounds, Map as LeafletMap, Marker } from 'leaflet';
import { useMarks } from '@/components/providers/MarksProvider';
import { useToast } from '@/components/providers/Toaster';
import { MarkButton } from '@/components/ui/MarkButton';
import { VerificationBadge } from '@/components/ui/Badges';
import { Icon } from '@/components/ui/Icon';
import type { Precision, Verification } from '@/lib/types';
import styles from './InteractiveMap.module.css';

export interface MapLocation {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categoryName: string;
  x: number | null;
  y: number | null;
  precision: Precision;
  grid: string | null;
  note: string | null;
  verification: Verification;
  updatedAt: string;
  sourceLabel: string | null;
  sourceUrl: string | null;
  image: { src: string; srcSet: string; credit: string | null } | null;
}

export interface MapCategory {
  slug: string;
  name: string;
  count: number;
}

const PRECISION_LABEL: Record<Precision, string> = {
  exact: 'Exacta (medida en el juego)',
  approximate: 'Aproximada (rótulo del mapa oficial)',
  area: 'Zona general',
  unknown: 'Sin posición',
};

const MAX_NATIVE = 5;
const MAP_W = 5775;
const MAP_H = 7900;

function bucket(cat: string) {
  if (cat === 'regiones') return 'region';
  if (cat === 'ciudades') return 'city';
  if (cat === 'otros') return 'island';
  if (cat === 'coleccionables') return 'collectible';
  if (cat === 'secretos') return 'secret';
  return 'poi';
}

export function InteractiveMap({
  locations,
  categories,
  initialSlug,
  tilesEnabled,
}: {
  locations: MapLocation[];
  categories: MapCategory[];
  initialSlug?: string | null;
  tilesEnabled: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef(new Map<string, Marker>());
  const boundsRef = useRef<LatLngBounds | null>(null);
  const toLatLngRef = useRef<((x: number, y: number) => [number, number]) | null>(null);
  const { has, count, ready, signedIn } = useMarks();
  const toast = useToast();
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState<string | null>(initialSlug ?? null);
  const [active, setActive] = useState<Set<string>>(() => new Set(categories.filter((c) => c.count > 0).map((c) => c.slug)));
  const [query, setQuery] = useState('');
  const [hideDone, setHideDone] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  const bySlug = useMemo(() => new Map(locations.map((l) => [l.slug, l])), [locations]);
  const current = selected ? (bySlug.get(selected) ?? null) : null;
  const positioned = useMemo(() => locations.filter((l) => l.x !== null && l.y !== null), [locations]);

  const isDone = useCallback((l: MapLocation) => has(l.id, l.category === 'coleccionables' ? 'collected' : 'visited'), [has]);
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const visible = useMemo(() => {
    const q = norm(query.trim());
    return locations.filter(
      (l) => active.has(l.category) && (!q || norm(`${l.title} ${l.categoryName} ${l.grid ?? ''}`).includes(q)) && (!hideDone || !isDone(l)),
    );
  }, [locations, active, query, hideDone, isDone]);
  const visibleSlugs = useMemo(() => new Set(visible.map((l) => l.slug)), [visible]);

  const explorable = locations.filter((l) => l.category !== 'coleccionables');
  const collectibles = locations.filter((l) => l.category === 'coleccionables');
  const visitedN = ready ? count('visited', explorable.map((l) => l.id)) : 0;
  const collectedN = ready ? count('collected', collectibles.map((l) => l.id)) : 0;

  const select = useCallback(
    (slug: string | null, fly = true) => {
      setSelected(slug);
      window.history.replaceState(null, '', slug ? `/mapa/${slug}` : '/mapa');
      const l = slug ? bySlug.get(slug) : null;
      if (l && fly && l.x !== null && l.y !== null && mapRef.current && toLatLngRef.current) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const target = toLatLngRef.current(l.x, l.y);
        const z = Math.max(mapRef.current.getZoom(), l.precision === 'area' ? 2.5 : 3.5);
        if (reduce) mapRef.current.setView(target, z);
        else mapRef.current.flyTo(target, z, { duration: 0.6 });
      }
      if (slug) setPanelOpen(false);
    },
    [bySlug],
  );

  /* ---------- Inicialización de Leaflet ---------- */
  useEffect(() => {
    let disposed = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (disposed || !host.current || mapRef.current) return;
      const map = L.map(host.current, {
        crs: L.CRS.Simple,
        minZoom: 0,
        maxZoom: MAX_NATIVE + 1,
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        wheelPxPerZoomLevel: 90,
        attributionControl: true,
        zoomControl: false,
        keyboard: true,
      });
      const toLatLng = (x: number, y: number): [number, number] => {
        const p = map.unproject([x * MAP_W, y * MAP_H], MAX_NATIVE);
        return [p.lat, p.lng];
      };
      toLatLngRef.current = toLatLng;
      const bounds = L.latLngBounds(map.unproject([0, MAP_H], MAX_NATIVE), map.unproject([MAP_W, 0], MAX_NATIVE));
      boundsRef.current = bounds;
      if (tilesEnabled) {
        L.tileLayer('/tiles/leonida/{z}/{y}/{x}.jpg', {
          bounds,
          maxNativeZoom: MAX_NATIVE,
          maxZoom: MAX_NATIVE + 1,
          noWrap: true,
          tileSize: 256,
          attribution: 'Mapa oficial de Leónida © Rockstar Games',
        }).addTo(map);
      }
      map.attributionControl.setPrefix('GTA6HUB');
      map.setMaxBounds(bounds.pad(0.15));
      map.fitBounds(bounds, { padding: [8, 8] });
      map.setMinZoom(map.getZoom() - 0.25);
      L.control.zoom({ position: 'topright', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(map);

      const syncZoom = () => host.current?.setAttribute('data-zoom', String(Math.floor(map.getZoom())));
      map.on('zoomend', syncZoom);
      syncZoom();

      for (const l of positioned) {
        const m = L.marker(toLatLng(l.x!, l.y!), {
          keyboard: true,
          title: l.title,
          alt: `${l.title} · ${l.categoryName}`,
          icon: L.divIcon({
            className: `${styles.pin}`,
            html: `<span class="${styles.dot}" data-kind="${bucket(l.category)}" data-precision="${l.precision}" data-verification="${l.verification}"></span><span class="${styles.label}" data-kind="${bucket(l.category)}">${l.title.replace(/[<>&]/g, '')}</span>`,
            // Chincheta con guía: la cabeza queda por encima del rótulo impreso y la punta marca
            // su posición, para no tapar el texto del mapa oficial.
            iconSize: [16, 30],
            iconAnchor: [8, 30],
          }),
        });
        m.on('click', () => select(l.slug, false));
        markersRef.current.set(l.slug, m);
      }
      mapRef.current = map;
      setLoaded(true);
      if (initialSlug) {
        const l = positioned.find((p) => p.slug === initialSlug);
        if (l) map.setView(toLatLng(l.x!, l.y!), l.precision === 'area' ? 2.5 : 3.5);
      }
    })();
    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- Sincronizar marcadores con filtros, selección y progreso ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const [slug, m] of markersRef.current) {
      const show = visibleSlugs.has(slug);
      if (show && !map.hasLayer(m)) m.addTo(map);
      if (!show && map.hasLayer(m)) m.remove();
      const el = m.getElement();
      if (el) {
        const l = bySlug.get(slug)!;
        el.classList.toggle(styles.selected, slug === selected);
        el.classList.toggle(styles.done, ready && isDone(l));
      }
    }
  }, [visibleSlugs, selected, ready, isDone, bySlug, loaded]);

  const toggleCategory = (slug: string) =>
    setActive((s) => {
      const n = new Set(s);
      if (n.has(slug)) n.delete(slug);
      else n.add(slug);
      return n;
    });

  return (
    <div className={styles.app}>
      {/* ---------- Panel ---------- */}
      <aside className={styles.panel} data-open={panelOpen || undefined} aria-label="Filtros y lugares del mapa">
        <div className={styles.panelHead}>
          <div>
            <p className="t-label">Mapa oficial</p>
            <p className={styles.panelTitle}>Leónida</p>
          </div>
          <button type="button" className={styles.panelToggle} onClick={() => setPanelOpen((o) => !o)} aria-expanded={panelOpen}>
            <Icon name={panelOpen ? 'chevronDown' : 'filter'} size={18} />
            <span>{panelOpen ? 'Cerrar' : 'Filtros y lista'}</span>
          </button>
        </div>

        <div className={styles.progress}>
          <div className={styles.progressRow}>
            <span className="t-label">Regiones y lugares visitados</span>
            <span className="t-num">
              {visitedN}/{explorable.length}
            </span>
          </div>
          <div className={styles.progressTrack}>
            <span style={{ width: `${explorable.length ? (visitedN / explorable.length) * 100 : 0}%` }} />
          </div>
          <div className={styles.progressRow}>
            <span className="t-label">Coleccionables</span>
            <span className="t-num">{collectibles.length ? `${collectedN}/${collectibles.length}` : 'Pendientes'}</span>
          </div>
          <p className={styles.progressNote}>
            {signedIn ? (
              'Progreso guardado en tu cuenta.'
            ) : (
              <>
                Guardado en este navegador.{' '}
                <Link href="/registro?next=/mapa" className="link">
                  Crea una cuenta
                </Link>{' '}
                para no perderlo.
              </>
            )}
          </p>
        </div>

        <div className={styles.panelBody}>
          <label className={styles.search}>
            <Icon name="search" size={16} />
            <span className="sr-only">Buscar en el mapa</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Lugar, condado o cuadrícula (p. ej. G7)" autoComplete="off" />
          </label>

          <fieldset className={styles.cats}>
            <legend className="t-label">Categorías</legend>
            {categories.map((c) => (
              <label key={c.slug} className={styles.cat} data-empty={c.count === 0 || undefined}>
                <input type="checkbox" checked={active.has(c.slug)} onChange={() => toggleCategory(c.slug)} disabled={c.count === 0} />
                <span className={styles.catSwatch} data-kind={bucket(c.slug)} aria-hidden="true" />
                <span className={styles.catName}>{c.name}</span>
                <span className={styles.catCount}>{c.count > 0 ? c.count : 'pendiente'}</span>
              </label>
            ))}
            <label className={styles.cat} data-toggle="">
              <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />
              <span className={styles.catName}>Ocultar los ya visitados</span>
            </label>
          </fieldset>

          <div className={styles.results}>
            <p className="t-label">
              {visible.length} {visible.length === 1 ? 'lugar' : 'lugares'}
            </p>
            {visible.length === 0 ? (
              <p className={styles.noResults}>Ningún lugar coincide con los filtros.</p>
            ) : (
              <ul role="list">
                {visible.map((l) => (
                  <li key={l.id}>
                    <button type="button" className={styles.result} aria-current={selected === l.slug || undefined} onClick={() => select(l.slug)}>
                      <span className={styles.catSwatch} data-kind={bucket(l.category)} aria-hidden="true" />
                      <span className={styles.resultName}>{l.title}</span>
                      <span className={styles.resultGrid}>{l.grid}</span>
                      {ready && isDone(l) && <Icon name="check" size={14} className={styles.resultDone} />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>

      {/* ---------- Mapa ---------- */}
      <div className={styles.stage}>
        <div ref={host} className={styles.leaflet} role="region" aria-label="Mapa oficial de Leónida. Arrastra o usa las flechas para desplazarte y + / − para el zoom." />
        {!loaded && (
          <div className={styles.loader} aria-live="polite">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/brand/symbols/isotype.webp" alt="" width={46} height={52} className={styles.loaderMark} />
            <span className="t-label">Cargando el mapa oficial</span>
          </div>
        )}
        {!tilesEnabled && (
          <div className={styles.unavailable}>
            <p className="t-label">Mapa oficial</p>
            <p>La cartografía de Rockstar está pendiente de confirmar sus permisos de publicación. Los lugares siguen disponibles en la lista.</p>
            <a href="https://www.rockstargames.com/VI/media" target="_blank" rel="noopener noreferrer" className="link">
              Ver el mapa en la galería oficial ↗
            </a>
          </div>
        )}

        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.legendDot} data-precision="approximate" /> Rótulo del mapa
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDot} data-precision="area" /> Zona
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDot} data-verification="pending" /> Pendiente
          </span>
        </div>

        {current && (
          <section className={styles.sheet} aria-labelledby="ficha-lugar" key={current.slug}>
            {current.image && (
              <figure className={styles.sheetImage}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={current.image.src} srcSet={current.image.srcSet} sizes="380px" alt={current.title} loading="lazy" />
                {current.image.credit && <figcaption>{current.image.credit}</figcaption>}
              </figure>
            )}
            <header className={styles.sheetHead}>
              <div className={styles.sheetMeta}>
                <span className="t-kicker t-kicker--accent">{current.categoryName}</span>
                {current.grid && <span className="t-meta">Cuadrícula {current.grid}</span>}
              </div>
              <button type="button" className={styles.sheetClose} onClick={() => select(null, false)} aria-label="Cerrar ficha">
                <Icon name="close" size={18} />
              </button>
            </header>
            <h2 id="ficha-lugar" className={styles.sheetTitle}>
              {current.title}
            </h2>
            <VerificationBadge value={current.verification} long />
            <p className={styles.sheetText}>{current.excerpt}</p>
            {current.note && <p className={styles.sheetNote}>{current.note}</p>}
            <dl className={styles.sheetFacts}>
              <div>
                <dt>Precisión</dt>
                <dd>{PRECISION_LABEL[current.precision]}</dd>
              </div>
              {current.sourceLabel && (
                <div>
                  <dt>Fuente</dt>
                  <dd>
                    {current.sourceUrl ? (
                      <a href={current.sourceUrl} target="_blank" rel="noopener noreferrer" className="link">
                        {current.sourceLabel}
                      </a>
                    ) : (
                      current.sourceLabel
                    )}
                  </dd>
                </div>
              )}
              <div>
                <dt>Actualizado</dt>
                <dd>{new Date(current.updatedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}</dd>
              </div>
            </dl>
            <div className={styles.sheetActions}>
              <MarkButton entryId={current.id} kind={current.category === 'coleccionables' ? 'collected' : 'visited'} size="sm" />
              <MarkButton entryId={current.id} kind="favorite" size="sm" iconOnly />
              <button
                type="button"
                className="btn btn--sm btn--ghost"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`${window.location.origin}/mapa/${current.slug}`);
                    toast('Enlace copiado.');
                  } catch {
                    toast('No se ha podido copiar el enlace.', 'error');
                  }
                }}
                title="Copiar enlace directo a esta localización"
              >
                <Icon name="external" size={14} /> Copiar enlace
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
