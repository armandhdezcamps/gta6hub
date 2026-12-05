'use client';

import 'leaflet/dist/leaflet.css';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { LayerGroup, Map as LeafletMap, Marker } from 'leaflet';
import { useMarks } from '@/components/providers/MarksProvider';
import { useToast } from '@/components/providers/Toaster';
import { MarkButton } from '@/components/ui/MarkButton';
import { EvidenceBadge, EvidenceGlyph } from '@/components/ui/Badges';
import { Icon } from '@/components/ui/Icon';
import { EVIDENCE_META } from '@/lib/taxonomy';
import { EVIDENCE_LEVELS, type Evidence, type Precision } from '@/lib/types';
import styles from './InteractiveMap.module.css';

export interface MapLocation {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categoryName: string;
  subcategory: string | null;
  x: number | null;
  y: number | null;
  precision: Precision;
  grid: string | null;
  note: string | null;
  evidence: Evidence;
  region: { slug: string; name: string } | null;
  anchor: { slug: string; title: string } | null;
  reference: string | null;
  sources: { label: string; url: string | null; evidence: string | null }[];
  related: string[];
  characters: { slug: string; name: string }[];
  points: { x: number; y: number; label: string }[];
  reviewedAt: string | null;
  updatedAt: string;
  image: { src: string; srcSet: string; credit: string | null } | null;
}

export interface MapCategory {
  slug: string;
  name: string;
}

const PRECISION_LABEL: Record<Precision, string> = {
  exact: 'Exacta, medida en el juego',
  approximate: 'Aproximada: rótulo del mapa oficial',
  area: 'Zona: la fuente nombra el área, no el punto',
  unknown: 'Sin posición publicada',
};

/** Agrupación editorial de las categorías del mapa (las creadas en el panel caen en «Otros»). */
const GROUPS: { id: string; label: string; cats: string[] }[] = [
  { id: 'geo', label: 'Geografía', cats: ['regiones', 'ciudades', 'otros', 'aguas', 'carreteras'] },
  { id: 'lugares', label: 'Lugares e infraestructura', cats: ['lugares-de-interes', 'lugares-de-personajes'] },
  { id: 'negocios', label: 'Negocios', cats: ['tiendas', 'restaurantes', 'gasolineras', 'garajes', 'ocio'] },
  { id: 'explorar', label: 'Exploración', cats: ['actividades', 'coleccionables', 'secretos', 'misiones'] },
];

const KIND: Record<string, string> = {
  regiones: 'region',
  ciudades: 'city',
  otros: 'island',
  aguas: 'water',
  carreteras: 'road',
  'lugares-de-interes': 'poi',
  'lugares-de-personajes': 'character',
  tiendas: 'business',
  restaurantes: 'business',
  gasolineras: 'business',
  garajes: 'business',
  ocio: 'business',
  actividades: 'activity',
  coleccionables: 'collectible',
  secretos: 'secret',
  misiones: 'activity',
};
const kind = (cat: string) => KIND[cat] ?? 'poi';

const MAX_NATIVE = 5;
const MAP_W = 5775;
const MAP_H = 7900;

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const esc = (s: string) => s.replace(/[<>&"]/g, '');
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

/**
 * La ficha tapa parte del mapa: abajo en pantallas estrechas, a la derecha en escritorio.
 * El lugar se centra en la parte que queda visible.
 */
function centerFor(map: LeafletMap, target: [number, number], z: number): [number, number] {
  const size = map.getSize();
  const narrow = window.matchMedia('(max-width: 960px)').matches;
  const offset: [number, number] = narrow ? [0, size.y * 0.28] : size.x > 900 ? [234, 0] : [0, 0];
  if (!offset[0] && !offset[1]) return target;
  const c = map.unproject(map.project(target, z).add(offset), z);
  return [c.lat, c.lng];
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
  const leafletRef = useRef<typeof import('leaflet') | null>(null);
  const markersRef = useRef(new Map<string, Marker>());
  const clusterLayerRef = useRef<LayerGroup | null>(null);
  const pointsLayerRef = useRef<LayerGroup | null>(null);
  const toLatLngRef = useRef<((x: number, y: number) => [number, number]) | null>(null);
  const urlReady = useRef(false);
  const { has, count, ready, signedIn } = useMarks();
  const toast = useToast();

  /* ---------- Datos derivados ---------- */
  const bySlug = useMemo(() => new Map(locations.map((l) => [l.slug, l])), [locations]);
  const catCount = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of locations) m.set(l.category, (m.get(l.category) ?? 0) + 1);
    return m;
  }, [locations]);
  const levelCount = useMemo(() => {
    const m = new Map<Evidence, number>();
    for (const l of locations) m.set(l.evidence, (m.get(l.evidence) ?? 0) + 1);
    return m;
  }, [locations]);
  const groups = useMemo(() => {
    const known = new Set(GROUPS.flatMap((g) => g.cats));
    const byCat = new Map(categories.map((c) => [c.slug, c]));
    const out = GROUPS.map((g) => ({ ...g, items: g.cats.map((c) => byCat.get(c)).filter((c): c is MapCategory => !!c) }));
    const rest = categories.filter((c) => !known.has(c.slug));
    if (rest.length) out.push({ id: 'otros-panel', label: 'Otros', cats: rest.map((c) => c.slug), items: rest });
    return out.filter((g) => g.items.length > 0);
  }, [categories]);
  const defaultCats = useMemo(() => categories.filter((c) => (catCount.get(c.slug) ?? 0) > 0).map((c) => c.slug), [categories, catCount]);

  /* ---------- Estado ---------- */
  const [loaded, setLoaded] = useState(false);
  const [zoomTick, setZoomTick] = useState(0);
  const [selected, setSelected] = useState<string | null>(initialSlug ?? null);
  const [active, setActive] = useState<Set<string>>(() => new Set(defaultCats));
  const [levels, setLevels] = useState<Set<Evidence>>(() => new Set(EVIDENCE_LEVELS));
  const [query, setQuery] = useState('');
  const [hideDone, setHideDone] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [stack, setStack] = useState<string[] | null>(null);

  const current = selected ? (bySlug.get(selected) ?? null) : null;
  const isDone = useCallback((l: MapLocation) => has(l.id, l.category === 'coleccionables' ? 'collected' : 'visited'), [has]);

  const visible = useMemo(() => {
    const q = norm(query.trim());
    return locations.filter(
      (l) =>
        active.has(l.category) &&
        levels.has(l.evidence) &&
        (!q || norm(`${l.title} ${l.categoryName} ${l.subcategory ?? ''} ${l.grid ?? ''} ${l.anchor?.title ?? ''} ${l.region?.name ?? ''}`).includes(q)) &&
        (!hideDone || !isDone(l)),
    );
  }, [locations, active, levels, query, hideDone, isDone]);
  const onMap = useMemo(() => visible.filter((l) => l.x !== null && l.y !== null), [visible]);
  const offMap = useMemo(() => visible.filter((l) => l.x === null || l.y === null), [visible]);
  const totalOnMap = useMemo(() => locations.filter((l) => l.x !== null).length, [locations]);
  const filtered = active.size !== defaultCats.length || levels.size !== EVIDENCE_LEVELS.length || query.trim() !== '' || hideDone;

  const explorable = locations.filter((l) => l.category !== 'coleccionables');
  const collectibles = locations.filter((l) => l.category === 'coleccionables');
  const visitedN = ready ? count('visited', explorable.map((l) => l.id)) : 0;
  const collectedN = ready ? count('collected', collectibles.map((l) => l.id)) : 0;

  /* ---------- Estado en la URL (enlaces compartibles) ---------- */
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const cats = p.get('cat');
    if (cats) {
      const valid = cats.split(',').filter((c) => catCount.has(c));
      if (valid.length) setActive(new Set(valid));
    }
    const lv = p.get('nivel');
    if (lv) {
      const valid = lv.split(',').filter((v): v is Evidence => (EVIDENCE_LEVELS as readonly string[]).includes(v));
      if (valid.length) setLevels(new Set(valid));
    }
    const q = p.get('q');
    if (q) setQuery(q.slice(0, 80));
    urlReady.current = true;
    // Solo al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!urlReady.current) return;
    const p = new URLSearchParams();
    if (active.size !== defaultCats.length || defaultCats.some((c) => !active.has(c))) p.set('cat', [...active].join(','));
    if (levels.size !== EVIDENCE_LEVELS.length) p.set('nivel', [...levels].join(','));
    if (query.trim()) p.set('q', query.trim());
    const qs = p.toString();
    window.history.replaceState(null, '', `${selected ? `/mapa/${selected}` : '/mapa'}${qs ? `?${qs}` : ''}`);
    const t = selected ? bySlug.get(selected)?.title : null;
    document.title = t ? `${t} · GTA6HUB` : 'Mapa interactivo de GTA 6: Leónida lugar a lugar · GTA6HUB';
  }, [active, levels, query, selected, defaultCats, bySlug]);

  /* ---------- Selección ---------- */
  const select = useCallback(
    (slug: string | null, fly = true) => {
      setSelected(slug);
      setStack(null);
      const l = slug ? bySlug.get(slug) : null;
      if (l && fly && l.x !== null && l.y !== null && mapRef.current && toLatLngRef.current) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const z = Math.max(mapRef.current.getZoom(), l.precision === 'area' ? 2.75 : 3.5);
        const target = centerFor(mapRef.current, toLatLngRef.current(l.x, l.y), z);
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
      leafletRef.current = L;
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

      const syncZoom = () => {
        host.current?.setAttribute('data-zoom', String(Math.floor(map.getZoom())));
        setZoomTick((t) => t + 1);
      };
      map.on('zoomend', syncZoom);
      syncZoom();

      for (const l of locations) {
        if (l.x === null || l.y === null) continue;
        const k = kind(l.category);
        const m = L.marker(toLatLng(l.x, l.y), {
          keyboard: true,
          title: l.title,
          alt: `${l.title} · ${l.categoryName}`,
          icon: L.divIcon({
            className: styles.pin,
            html: `<span class="${styles.dot}" data-kind="${k}" data-precision="${l.precision}" data-evidence="${l.evidence}"></span><span class="${styles.label}">${esc(l.title)}</span>`,
            // Chincheta con guía: la cabeza queda por encima del rótulo impreso y la punta marca
            // su posición, para no tapar el texto del mapa oficial.
            iconSize: [16, 30],
            iconAnchor: [8, 30],
          }),
        });
        m.on('click', () => select(l.slug, false));
        markersRef.current.set(l.slug, m);
      }
      clusterLayerRef.current = L.layerGroup().addTo(map);
      pointsLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setLoaded(true);
      if (initialSlug) {
        const l = locations.find((p) => p.slug === initialSlug && p.x !== null);
        if (l) {
          const z = l.precision === 'area' ? 2.75 : 3.5;
          map.setView(centerFor(map, toLatLng(l.x!, l.y!), z), z);
        }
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

  /* ---------- Agrupación de marcadores (sin dependencias: rejilla en píxeles por nivel de zoom) ---------- */
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    const layer = clusterLayerRef.current;
    if (!map || !L || !layer || !toLatLngRef.current) return;
    const toLatLng = toLatLngRef.current;
    layer.clearLayers();
    const z = map.getZoom();
    // Celda de agrupación: amplia de lejos, estrecha de cerca y, en el zoom máximo, solo
    // se agrupan los lugares que comparten exactamente la misma posición.
    const cell = z >= MAX_NATIVE ? 0 : z >= 3.5 ? 24 : z >= 2 ? 34 : 40;
    const buckets = new Map<string, MapLocation[]>();
    for (const l of onMap) {
      if (l.slug === selected) continue;
      const p = map.project(toLatLng(l.x!, l.y!), z);
      const key = cell ? `${Math.floor(p.x / cell)}:${Math.floor(p.y / cell)}` : `${l.x}:${l.y}`;
      const b = buckets.get(key);
      if (b) b.push(l);
      else buckets.set(key, [l]);
    }
    for (const members of buckets.values()) {
      if (members.length === 1) {
        const m = markersRef.current.get(members[0].slug);
        if (m) {
          layer.addLayer(m);
          const el = m.getElement();
          el?.classList.remove(styles.selected);
          el?.classList.toggle(styles.done, ready && isDone(members[0]));
        }
        continue;
      }
      const lat = members.reduce((s, l) => s + toLatLng(l.x!, l.y!)[0], 0) / members.length;
      const lng = members.reduce((s, l) => s + toLatLng(l.x!, l.y!)[1], 0) / members.length;
      const n = members.length;
      const size = n < 5 ? 26 : n < 15 ? 30 : 36;
      const same = members.every((l) => l.x === members[0].x && l.y === members[0].y);
      const c = L.marker([lat, lng], {
        keyboard: true,
        title: same ? `${n} lugares en el mismo punto` : `${n} lugares agrupados: acercar`,
        icon: L.divIcon({
          className: styles.cluster,
          html: `<span data-same="${same || undefined}">${n}</span>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        }),
      });
      c.on('click', () => {
        if (same || map.getZoom() >= MAX_NATIVE) {
          setSelected(null);
          setStack(members.map((l) => l.slug));
          return;
        }
        const b = L.latLngBounds(members.map((l) => toLatLng(l.x!, l.y!)));
        map.flyToBounds(b, { padding: [80, 80], maxZoom: Math.min(MAX_NATIVE, z + 2), duration: 0.5 });
      });
      layer.addLayer(c);
    }
    // El lugar seleccionado siempre va suelto y encima.
    if (current && current.x !== null) {
      const m = markersRef.current.get(current.slug);
      if (m) {
        layer.addLayer(m);
        m.getElement()?.classList.add(styles.selected);
      }
    }
  }, [onMap, selected, current, zoomTick, loaded, ready, isDone]);

  /* ---------- Posiciones secundarias del lugar seleccionado (escudos de carretera…) ---------- */
  useEffect(() => {
    const L = leafletRef.current;
    const layer = pointsLayerRef.current;
    if (!L || !layer || !toLatLngRef.current) return;
    layer.clearLayers();
    if (!current?.points.length) return;
    for (const p of current.points) {
      L.marker(toLatLngRef.current(p.x, p.y), {
        keyboard: false,
        title: `${current.title} · ${p.label}`,
        icon: L.divIcon({ className: styles.subpoint, html: '<span></span>', iconSize: [12, 12], iconAnchor: [6, 6] }),
      }).addTo(layer);
    }
  }, [current, loaded]);

  /* ---------- Relacionados ---------- */
  const related = useMemo(() => {
    if (!current) return null;
    const explicit = current.related.map((s) => bySlug.get(s)).filter((l): l is MapLocation => !!l && l.slug !== current.slug);
    const here = locations.filter((l) => l.anchor?.slug === current.slug);
    const taken = new Set([current.slug, ...explicit.map((l) => l.slug), ...here.map((l) => l.slug)]);
    const near =
      current.x !== null && current.y !== null
        ? locations
            .filter((l) => l.x !== null && l.y !== null && !taken.has(l.slug) && !(l.x === current.x && l.y === current.y))
            .map((l) => ({ l, d: Math.hypot((l.x! - current.x!) * MAP_W, (l.y! - current.y!) * MAP_H) }))
            .sort((a, b) => a.d - b.d)
            .slice(0, 4)
            .map((r) => r.l)
        : [];
    return { explicit, here, near };
  }, [current, bySlug, locations]);

  const toggle = <T,>(set: Dispatch<SetStateAction<Set<T>>>, v: T) =>
    set((s) => {
      const n = new Set(s);
      if (n.has(v)) n.delete(v);
      else n.add(v);
      return n;
    });
  const toggleGroup = (cats: string[]) =>
    setActive((s) => {
      const usable = cats.filter((c) => (catCount.get(c) ?? 0) > 0);
      const allOn = usable.every((c) => s.has(c));
      const n = new Set(s);
      for (const c of usable) {
        if (allOn) n.delete(c);
        else n.add(c);
      }
      return n;
    });
  const reset = () => {
    setActive(new Set(defaultCats));
    setLevels(new Set(EVIDENCE_LEVELS));
    setQuery('');
    setHideDone(false);
  };

  const stackItems = stack?.map((s) => bySlug.get(s)).filter((l): l is MapLocation => !!l) ?? null;

  const resultRow = (l: MapLocation) => (
    <li key={l.id}>
      <button type="button" className={styles.result} aria-current={selected === l.slug || undefined} onClick={() => select(l.slug)}>
        <span className={styles.swatch} data-kind={kind(l.category)} aria-hidden="true" />
        <span className={styles.resultText}>
          <span className={styles.resultName}>{l.title}</span>
          <span className={styles.resultMeta}>
            {l.subcategory ?? l.categoryName}
            {l.anchor ? ` · ${l.anchor.title}` : ''}
          </span>
        </span>
        {l.grid && l.precision !== 'area' && <span className={styles.resultGrid}>{l.grid}</span>}
        {l.evidence !== 'official' && <EvidenceGlyph value={l.evidence} />}
        {ready && isDone(l) && <Icon name="check" size={14} className={styles.resultDone} />}
      </button>
    </li>
  );

  return (
    <div className={styles.app}>
      {/* ---------- Panel ---------- */}
      <aside className={styles.panel} data-open={panelOpen || undefined} aria-label="Buscar y filtrar lugares del mapa">
        <div className={styles.panelHead}>
          <div>
            <h2 className={styles.panelTitle}>Leónida</h2>
            <p className={styles.counter} aria-live="polite">
              {filtered ? (
                <>
                  <strong>{visible.length}</strong> de {locations.length} lugares
                </>
              ) : (
                <>
                  <strong>{locations.length}</strong> lugares · {totalOnMap} en el mapa
                </>
              )}
            </p>
          </div>
          <button type="button" className={styles.panelToggle} onClick={() => setPanelOpen((o) => !o)} aria-expanded={panelOpen}>
            <Icon name={panelOpen ? 'chevronDown' : 'filter'} size={18} />
            <span>{panelOpen ? 'Cerrar' : 'Filtros y lista'}</span>
          </button>
        </div>

        <div className={styles.searchRow}>
          <label className={styles.search}>
            <Icon name="search" size={16} />
            <span className="sr-only">Buscar en el mapa</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setPanelOpen(true)}
              placeholder="Lugar, barrio, tipo o cuadrícula (G7)"
              autoComplete="off"
              maxLength={80}
            />
          </label>
        </div>

        <div className={styles.panelBody}>
          <details className={styles.filters} open>
            <summary>
              Categorías <span className={styles.summaryCount}>{active.size}</span>
            </summary>
            {groups.map((g) => {
              const usable = g.items.filter((c) => (catCount.get(c.slug) ?? 0) > 0);
              const allOn = usable.length > 0 && usable.every((c) => active.has(c.slug));
              return (
                <fieldset key={g.id} className={styles.group}>
                  <legend className={styles.groupHead}>
                    <span>{g.label}</span>
                    {usable.length > 1 && (
                      <button type="button" className={styles.groupToggle} onClick={() => toggleGroup(g.cats)}>
                        {allOn ? 'Ninguna' : 'Todas'}
                      </button>
                    )}
                  </legend>
                  {g.items.map((c) => {
                    const n = catCount.get(c.slug) ?? 0;
                    return (
                      <label key={c.slug} className={styles.cat} data-empty={n === 0 || undefined}>
                        <input type="checkbox" checked={active.has(c.slug)} onChange={() => toggle(setActive, c.slug)} disabled={n === 0} />
                        <span className={styles.swatch} data-kind={kind(c.slug)} aria-hidden="true" />
                        <span className={styles.catName}>{c.name}</span>
                        <span className={styles.catCount}>{n > 0 ? n : 'Sin datos'}</span>
                      </label>
                    );
                  })}
                </fieldset>
              );
            })}
          </details>

          <details className={styles.filters}>
            <summary>
              Nivel de evidencia <span className={styles.summaryCount}>{levels.size}/5</span>
            </summary>
            <div className={styles.levels}>
              {EVIDENCE_LEVELS.map((v) => {
                const n = levelCount.get(v) ?? 0;
                return (
                  <label key={v} className={styles.level} data-empty={n === 0 || undefined} title={EVIDENCE_META[v].description}>
                    <input type="checkbox" checked={levels.has(v)} onChange={() => toggle(setLevels, v)} />
                    <EvidenceGlyph value={v} />
                    <span className={styles.catName}>{EVIDENCE_META[v].label}</span>
                    <span className={styles.catCount}>{n}</span>
                  </label>
                );
              })}
            </div>
            <p className={styles.filterNote}>Los cinco niveles no se mezclan: cada lugar muestra el suyo en su ficha.</p>
          </details>

          <label className={styles.cat} data-toggle="">
            <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />
            <span className={styles.catName}>Ocultar los que ya he visitado</span>
          </label>

          <div className={styles.results}>
            <div className={styles.resultsHead}>
              <p>
                {visible.length} {visible.length === 1 ? 'resultado' : 'resultados'}
              </p>
              {filtered && (
                <button type="button" className={styles.reset} onClick={reset}>
                  Quitar filtros
                </button>
              )}
            </div>
            {visible.length === 0 ? (
              <p className={styles.noResults}>Ningún lugar coincide con la búsqueda o los filtros.</p>
            ) : (
              <>
                {onMap.length > 0 && (
                  <ul role="list" aria-label="Lugares en el mapa">
                    {onMap.map(resultRow)}
                  </ul>
                )}
                {offMap.length > 0 && (
                  <>
                    <p className={styles.subhead}>Documentados, sin posición publicada ({offMap.length})</p>
                    <ul role="list" aria-label="Lugares sin posición">
                      {offMap.map(resultRow)}
                    </ul>
                  </>
                )}
              </>
            )}
          </div>

          <div className={styles.progress}>
            <div className={styles.progressRow}>
              <span>Visitados</span>
              <span className="t-num">
                {visitedN}/{explorable.length}
              </span>
            </div>
            <div className={styles.progressTrack}>
              <span style={{ width: `${explorable.length ? (visitedN / explorable.length) * 100 : 0}%` }} />
            </div>
            <div className={styles.progressRow}>
              <span>Coleccionables</span>
              <span className="t-num">{collectibles.length ? `${collectedN}/${collectibles.length}` : 'Sin datos aún'}</span>
            </div>
            <p className={styles.progressNote}>
              {signedIn ? (
                'Tu progreso se guarda en tu cuenta.'
              ) : (
                <>
                  Se guarda en este navegador.{' '}
                  <Link href="/registro?next=/mapa" className="link">
                    Crea una cuenta
                  </Link>{' '}
                  para no perderlo.
                </>
              )}
            </p>
          </div>
        </div>
      </aside>

      {/* ---------- Mapa ---------- */}
      <div className={styles.stage}>
        <div
          ref={host}
          className={styles.leaflet}
          role="region"
          aria-label="Mapa oficial de Leónida. Arrastra o usa las flechas para desplazarte y + / − para el zoom."
        />
        {!loaded && (
          <div className={styles.loader} aria-live="polite">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/brand/symbols/isotype.webp" alt="" width={46} height={52} className={styles.loaderMark} />
            <span>Cargando el mapa</span>
          </div>
        )}
        {!tilesEnabled && (
          <div className={styles.unavailable}>
            <p className={styles.unavailableTitle}>Cartografía oficial no disponible</p>
            <p>La publicación del mapa de Rockstar está pendiente de confirmar sus permisos. Los lugares siguen disponibles en la lista.</p>
            <a href="https://www.rockstargames.com/VI/media" target="_blank" rel="noopener noreferrer" className="link">
              Ver el mapa en la galería oficial ↗
            </a>
          </div>
        )}

        <div className={styles.legend} aria-label="Leyenda">
          <span className={styles.legendItem}>
            <span className={styles.legendDot} /> Rótulo del mapa
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDot} data-precision="area" /> Zona
          </span>
          {onMap.some((l) => l.evidence !== 'official') && (
            <span className={styles.legendItem}>
              <span className={styles.legendDot} data-evidence="other" /> No oficial
            </span>
          )}
          <span className={styles.legendItem}>
            <span className={styles.legendCluster}>3</span> Grupo
          </span>
        </div>

        {stackItems && !current && (
          <section className={styles.sheet} aria-labelledby="grupo-lugares" key={stack!.join()}>
            <header className={styles.sheetHead}>
              <h2 id="grupo-lugares" className={styles.stackTitle}>
                {stackItems.length} lugares en este punto
              </h2>
              <button type="button" className={styles.sheetClose} onClick={() => setStack(null)} aria-label="Cerrar">
                <Icon name="close" size={18} />
              </button>
            </header>
            <p className={styles.sheetText}>Comparten posición porque la fuente solo nombra la zona. Elige uno:</p>
            <ul role="list" className={styles.stackList}>
              {stackItems.map(resultRow)}
            </ul>
          </section>
        )}

        {current && related && (
          <section className={styles.sheet} aria-labelledby="ficha-lugar" key={current.slug}>
            {current.image && (
              <figure className={styles.sheetImage}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={current.image.src} srcSet={current.image.srcSet} sizes="400px" alt={current.title} loading="lazy" />
                {current.image.credit && <figcaption>{current.image.credit}</figcaption>}
              </figure>
            )}
            <header className={styles.sheetHead}>
              <p className={styles.sheetKicker}>
                <span className={styles.swatch} data-kind={kind(current.category)} aria-hidden="true" />
                {current.categoryName}
                {current.subcategory && current.subcategory !== current.categoryName ? ` · ${current.subcategory}` : ''}
              </p>
              <button type="button" className={styles.sheetClose} onClick={() => select(null, false)} aria-label="Cerrar ficha">
                <Icon name="close" size={18} />
              </button>
            </header>
            <h2 id="ficha-lugar" className={styles.sheetTitle}>
              {current.title}
            </h2>
            <EvidenceBadge value={current.evidence} long />
            <p className={styles.sheetText}>{current.excerpt}</p>
            {current.note && <p className={styles.sheetNote}>{current.note}</p>}

            <dl className={styles.sheetFacts}>
              <div>
                <dt>Posición</dt>
                <dd>
                  {PRECISION_LABEL[current.precision]}
                  {current.grid && current.precision !== 'unknown' ? ` · cuadrícula ${current.grid}` : ''}
                  {current.anchor && (
                    <>
                      {' '}
                      (hereda la del rótulo de{' '}
                      <button type="button" className={styles.inlineLink} onClick={() => select(current.anchor!.slug)}>
                        {current.anchor.title}
                      </button>
                      )
                    </>
                  )}
                </dd>
              </div>
              {current.region && (
                <div>
                  <dt>Región</dt>
                  <dd>
                    <button type="button" className={styles.inlineLink} onClick={() => select(current.region!.slug)}>
                      {current.region.name}
                    </button>
                  </dd>
                </div>
              )}
              {current.reference && (
                <div>
                  <dt>Referencia</dt>
                  <dd>{current.reference}</dd>
                </div>
              )}
              {current.sources.length > 0 && (
                <div>
                  <dt>{current.sources.length === 1 ? 'Fuente' : 'Fuentes'}</dt>
                  <dd>
                    <ul role="list" className={styles.sourceList}>
                      {current.sources.map((s, i) => (
                        <li key={i}>
                          {s.url ? (
                            <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">
                              {s.label}
                            </a>
                          ) : (
                            s.label
                          )}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              <div>
                <dt>Revisado</dt>
                <dd>{fmtDate(current.reviewedAt ?? current.updatedAt)}</dd>
              </div>
            </dl>

            {current.characters.length > 0 && (
              <div className={styles.related}>
                <p className={styles.relatedHead}>Personajes</p>
                <ul role="list" className={styles.chips}>
                  {current.characters.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/personajes/${c.slug}`} className={styles.chip}>
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {[
              { label: 'Relacionados', items: related.explicit },
              { label: 'En esta zona', items: related.here },
              { label: 'Cerca en el mapa', items: related.near },
            ]
              .filter((g) => g.items.length > 0)
              .map((g) => (
                <div key={g.label} className={styles.related}>
                  <p className={styles.relatedHead}>{g.label}</p>
                  <ul role="list" className={styles.chips}>
                    {g.items.map((l) => (
                      <li key={l.slug}>
                        <button type="button" className={styles.chip} onClick={() => select(l.slug)}>
                          <span className={styles.swatch} data-kind={kind(l.category)} aria-hidden="true" />
                          {l.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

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
                title="Copiar el enlace directo a este lugar"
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
