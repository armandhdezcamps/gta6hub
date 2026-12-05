'use client';

import { useActionState, useEffect, useMemo, useRef, useState } from 'react';
import { saveEntryAction } from '@/app/actions/admin';
import type { FormState } from '@/app/actions/auth';
import { renderMarkdown, slugify } from '@/lib/markdown';
import { SPOILER_META, VERIFICATION_META } from '@/lib/taxonomy';
import { SPOILERS, VERIFICATIONS, type EntryType, type Source } from '@/lib/types';
import { useToast } from '@/components/providers/Toaster';
import styles from '../admin.module.css';

export interface EditorEntry {
  id?: number;
  type: EntryType;
  title: string;
  slug: string;
  kicker: string;
  excerpt: string;
  body: string;
  categoryId: number | null;
  status: 'draft' | 'published' | 'archived';
  verification: (typeof VERIFICATIONS)[number];
  spoiler: (typeof SPOILERS)[number];
  isDemo: boolean;
  featured: boolean;
  coverId: number | null;
  imageAsset: string | null;
  data: string;
  sources: Source[];
  seoTitle: string;
  seoDescription: string;
}

/** Recurso del registro central ofrecido en el selector de imagen. */
export interface EditorAsset {
  id: string;
  label: string;
  group: string;
  displayable: boolean;
}

const EMPTY_SOURCE: Source = { label: '', url: '', publisher: '', date: '', accessed: '', license: '', evidence: '' };

export function EntryEditor({
  entry,
  categories,
  media,
  assets,
  dataHelp,
  publicHref,
}: {
  entry: EditorEntry;
  categories: { id: number; name: string }[];
  media: { id: number; file: string; alt: string }[];
  assets: EditorAsset[];
  dataHelp: string;
  publicHref?: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveEntryAction, {});
  const [title, setTitle] = useState(entry.title);
  const [slug, setSlug] = useState(entry.slug);
  const [slugTouched, setSlugTouched] = useState(!!entry.id);
  const [body, setBody] = useState(entry.body);
  const [view, setView] = useState<'edit' | 'split' | 'preview'>('split');
  const [sources, setSources] = useState<Source[]>(entry.sources.length ? entry.sources : []);
  const [coverId, setCoverId] = useState(entry.coverId ? String(entry.coverId) : '');
  const [imageAsset, setImageAsset] = useState(entry.imageAsset ?? '');
  const [verification, setVerification] = useState(entry.verification);
  const [dirty, setDirty] = useState(false);
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const e = state.fieldErrors ?? {};

  const preview = useMemo(() => renderMarkdown(body).html, [body]);

  useEffect(() => {
    if (state.ok) {
      setDirty(false);
      toast(state.values?.status === 'published' ? 'Publicado.' : state.values?.status === 'archived' ? 'Archivado.' : 'Borrador guardado.');
    } else if (state.error) {
      toast(state.error, 'error');
    }
  }, [state, toast]);

  // Aviso al salir con cambios sin guardar.
  useEffect(() => {
    if (!dirty) return;
    const onBefore = (ev: BeforeUnloadEvent) => {
      ev.preventDefault();
    };
    window.addEventListener('beforeunload', onBefore);
    return () => window.removeEventListener('beforeunload', onBefore);
  }, [dirty]);

  // Guardar con Ctrl/Cmd+S como borrador.
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key === 's') {
        ev.preventDefault();
        const btn = formRef.current?.querySelector<HTMLButtonElement>('button[value="draft"]');
        btn?.click();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const selectedMedia = media.find((m) => String(m.id) === coverId);
  const selectedAsset = assets.find((a) => a.id === imageAsset);
  const assetGroups = useMemo(() => {
    const g = new Map<string, EditorAsset[]>();
    for (const a of assets) g.set(a.group, [...(g.get(a.group) ?? []), a]);
    return [...g.entries()];
  }, [assets]);
  const setSource = (i: number, patch: Partial<Source>) => setSources((cur) => cur.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  // Comprobaciones de procedencia (avisos, no bloqueos: la redacción decide).
  const filled = sources.filter((s) => s.label.trim());
  const provenance = [
    { ok: filled.length > 0, text: filled.length ? `${filled.length} fuente(s) citada(s)` : 'Sin fuentes citadas' },
    { ok: filled.some((s) => s.url), text: filled.some((s) => s.url) ? 'Al menos una fuente enlazada' : 'Ninguna fuente tiene URL' },
    { ok: filled.every((s) => s.accessed), text: filled.every((s) => s.accessed) ? 'Fechas de consulta completas' : 'Falta la fecha de consulta en alguna fuente' },
    {
      ok: !(verification === 'official' || verification === 'ingame') || filled.some((s) => s.evidence),
      text: 'Evidencia indicada para un dato confirmado',
    },
  ];

  return (
    <form ref={formRef} action={action} className={styles.editor} onChange={() => setDirty(true)} noValidate>
      {entry.id && <input type="hidden" name="id" value={entry.id} />}
      <input type="hidden" name="type" value={entry.type} />
      <input type="hidden" name="sources" value={JSON.stringify(sources.filter((s) => s.label.trim()))} />

      <div className={styles.editorMain}>
        <label className="field">
          <span className="field__label">Titular</span>
          <input
            name="title"
            className={`input ${styles.titleInput}`}
            value={title}
            onChange={(ev) => {
              setTitle(ev.target.value);
              if (!slugTouched) setSlug(slugify(ev.target.value));
            }}
            aria-invalid={!!e.title}
            required
          />
          {e.title && <span className="field__error">{e.title}</span>}
        </label>

        <div className={styles.split}>
          <label className="field">
            <span className="field__label">URL (slug)</span>
            <input
              name="slug"
              className="input"
              value={slug}
              onChange={(ev) => {
                setSlug(ev.target.value);
                setSlugTouched(true);
              }}
              aria-invalid={!!e.slug}
            />
            {e.slug ? <span className="field__error">{e.slug}</span> : <span className="field__hint">Cambiarla rompe los enlaces existentes.</span>}
          </label>
          <label className="field">
            <span className="field__label">Antetítulo</span>
            <input name="kicker" className="input" defaultValue={entry.kicker} maxLength={60} />
          </label>
        </div>

        <label className="field">
          <span className="field__label">Entradilla</span>
          <textarea name="excerpt" className="textarea" rows={3} defaultValue={entry.excerpt} maxLength={400} aria-invalid={!!e.excerpt} style={{ minHeight: 90 }} />
          {e.excerpt ? <span className="field__error">{e.excerpt}</span> : <span className="field__hint">Se usa en listados, buscador y como descripción si no hay SEO propio.</span>}
        </label>

        <div className="field">
          <div className={styles.bodyTabs} role="tablist" aria-label="Modo del editor">
            {(['edit', 'split', 'preview'] as const).map((v) => (
              <button key={v} type="button" role="tab" aria-selected={view === v} className={styles.bodyTab} onClick={() => setView(v)}>
                {v === 'edit' ? 'Escribir' : v === 'split' ? 'Dividido' : 'Vista previa'}
              </button>
            ))}
          </div>
          <div className={view === 'split' ? styles.split : undefined}>
            <textarea
              name="body"
              className={`textarea ${styles.bodyArea}`}
              value={body}
              onChange={(ev) => setBody(ev.target.value)}
              hidden={view === 'preview'}
              aria-label="Cuerpo en Markdown"
              spellCheck
            />
            {view !== 'edit' && (
              <div className={styles.preview} aria-label="Vista previa">
                <div className="prose" dangerouslySetInnerHTML={{ __html: preview }} />
              </div>
            )}
          </div>
          <span className="field__hint">
            Markdown: ## Título, **negrita**, *cursiva*, [enlace](url), listas, {'>'} cita, :::nota … ::: y :::spoiler Título … :::. Ctrl+S guarda
            como borrador.
          </span>
        </div>

        <fieldset className={styles.fieldset}>
          <legend className="field__label">Fuentes y procedencia</legend>
          {sources.map((s, i) => (
            <div key={i} className={styles.sourceCard}>
              <div className={styles.sourceRow}>
                <input className="input" placeholder="Nombre de la fuente" value={s.label} onChange={(ev) => setSource(i, { label: ev.target.value })} aria-label={`Fuente ${i + 1}: nombre`} />
                <input className="input" placeholder="https://…" value={s.url ?? ''} onChange={(ev) => setSource(i, { url: ev.target.value })} aria-label={`Fuente ${i + 1}: URL`} />
                <button type="button" className="btn btn--sm btn--ghost" onClick={() => setSources((cur) => cur.filter((_, j) => j !== i))}>
                  Quitar
                </button>
              </div>
              <div className={styles.sourceMeta}>
                <input className="input" placeholder="Editor o autor" value={s.publisher ?? ''} onChange={(ev) => setSource(i, { publisher: ev.target.value })} aria-label={`Fuente ${i + 1}: editor`} />
                <input className="input" placeholder="Publicada AAAA-MM-DD" value={s.date ?? ''} onChange={(ev) => setSource(i, { date: ev.target.value })} aria-label={`Fuente ${i + 1}: fecha de publicación`} />
                <input className="input" placeholder="Consultada AAAA-MM-DD" value={s.accessed ?? ''} onChange={(ev) => setSource(i, { accessed: ev.target.value })} aria-label={`Fuente ${i + 1}: fecha de consulta`} />
                <input className="input" placeholder="Licencia o permiso" value={s.license ?? ''} onChange={(ev) => setSource(i, { license: ev.target.value })} aria-label={`Fuente ${i + 1}: licencia`} />
              </div>
              <input className="input" placeholder="Evidencia: qué se comprobó exactamente (rótulo, pie de foto, minuto de vídeo…)" value={s.evidence ?? ''} onChange={(ev) => setSource(i, { evidence: ev.target.value })} aria-label={`Fuente ${i + 1}: evidencia`} />
            </div>
          ))}
          <div>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => setSources((cur) => [...cur, { ...EMPTY_SOURCE, accessed: new Date().toISOString().slice(0, 10) }])}
            >
              Añadir fuente
            </button>
          </div>
          {e.sources && <span className="field__error">{e.sources}</span>}
        </fieldset>

        <label className="field">
          <span className="field__label">Datos específicos (JSON)</span>
          <textarea name="data" className={`textarea ${styles.jsonArea}`} defaultValue={entry.data} aria-invalid={!!e.data} spellCheck={false} />
          {e.data ? <span className="field__error">{e.data}</span> : <span className="field__hint">{dataHelp}</span>}
        </label>

        <div className={styles.split}>
          <label className="field">
            <span className="field__label">Título SEO (opcional)</span>
            <input name="seoTitle" className="input" defaultValue={entry.seoTitle} maxLength={70} />
            {e.seoTitle && <span className="field__error">{e.seoTitle}</span>}
          </label>
          <label className="field">
            <span className="field__label">Descripción SEO (opcional)</span>
            <input name="seoDescription" className="input" defaultValue={entry.seoDescription} maxLength={170} />
            {e.seoDescription && <span className="field__error">{e.seoDescription}</span>}
          </label>
        </div>
      </div>

      <aside className={styles.editorSide} aria-label="Publicación">
        <div>
          <p className="t-label">Estado actual</p>
          <p style={{ fontWeight: 600 }}>
            {entry.status === 'published' ? 'Publicado' : entry.status === 'archived' ? 'Archivado' : entry.id ? 'Borrador' : 'Nuevo'}
            {dirty && <span className="t-meta"> · cambios sin guardar</span>}
          </p>
        </div>
        <div className="stack" style={{ ['--stack' as string]: '0.5rem' }}>
          <button type="submit" name="intent" value="publish" className="btn btn--primary" disabled={pending} style={{ width: '100%' }}>
            {pending ? 'Guardando…' : entry.status === 'published' ? 'Actualizar publicación' : 'Publicar'}
          </button>
          <button type="submit" name="intent" value="draft" className="btn" disabled={pending} style={{ width: '100%' }}>
            {entry.status === 'published' ? 'Pasar a borrador' : 'Guardar borrador'}
          </button>
          {entry.id && entry.status !== 'archived' && (
            <button type="submit" name="intent" value="archive" className="btn btn--ghost" disabled={pending} style={{ width: '100%' }}>
              Archivar
            </button>
          )}
          {publicHref && (
            <a href={publicHref} target="_blank" rel="noopener" className="btn btn--ghost" style={{ width: '100%' }}>
              {entry.status === 'published' ? 'Ver en la web' : 'Previsualizar en la web'} ↗
            </a>
          )}
        </div>

        <label className="field">
          <span className="field__label">Categoría</span>
          <select name="categoryId" className="select" defaultValue={entry.categoryId ?? ''} aria-invalid={!!e.categoryId}>
            <option value="">Sin categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {e.categoryId && <span className="field__error">{e.categoryId}</span>}
        </label>

        <label className="field">
          <span className="field__label">Verificación</span>
          <select name="verification" className="select" value={verification} onChange={(ev) => setVerification(ev.target.value as EditorEntry['verification'])}>
            {VERIFICATIONS.map((v) => (
              <option key={v} value={v}>
                {VERIFICATION_META[v].label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Spoilers</span>
          <select name="spoiler" className="select" defaultValue={entry.spoiler}>
            {SPOILERS.map((s) => (
              <option key={s} value={s}>
                {SPOILER_META[s].label}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.provenance} aria-label="Comprobación de procedencia">
          <p className="t-label">Procedencia</p>
          <ul role="list">
            {provenance.map((p) => (
              <li key={p.text} data-ok={p.ok ? '' : undefined}>
                <span aria-hidden="true">{p.ok ? '✓' : '!'}</span> {p.text}
              </li>
            ))}
          </ul>
        </div>

        <label className="field">
          <span className="field__label">Imagen del registro de recursos</span>
          <select name="imageAsset" className="select" value={imageAsset} onChange={(ev) => setImageAsset(ev.target.value)} aria-invalid={!!e.imageAsset}>
            <option value="">Sin imagen del registro</option>
            {assetGroups.map(([group, list]) => (
              <optgroup key={group} label={group}>
                {list.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {selectedAsset?.displayable && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/img/${selectedAsset.id}/480.webp`} alt="" style={{ marginTop: 8, aspectRatio: '16/10', objectFit: 'cover', width: '100%' }} />
          )}
          {e.imageAsset ? (
            <span className="field__error">{e.imageAsset}</span>
          ) : (
            <span className="field__hint">
              {selectedAsset && !selectedAsset.displayable
                ? 'Recurso oficial: no se muestra mientras OFFICIAL_MEDIA esté desactivado.'
                : 'Material oficial de Rockstar con crédito automático. Una imagen subida en Medios tiene prioridad.'}
            </span>
          )}
        </label>

        <label className="field">
          <span className="field__label">Imagen subida (Medios)</span>
          <select name="coverId" className="select" value={coverId} onChange={(ev) => setCoverId(ev.target.value)}>
            <option value="">Ninguna</option>
            {media.map((m) => (
              <option key={m.id} value={m.id}>
                #{m.id} · {m.alt.slice(0, 40)}
              </option>
            ))}
          </select>
          {selectedMedia && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/media/${selectedMedia.file}`} alt={selectedMedia.alt} style={{ marginTop: 8, aspectRatio: '16/10', objectFit: 'cover', width: '100%' }} />
          )}
          <span className="field__hint">Solo imágenes subidas con licencia en Medios.</span>
        </label>

        <label className="check">
          <input type="checkbox" name="featured" defaultChecked={entry.featured} /> Destacada en portada
        </label>
        <label className="check">
          <input type="checkbox" name="isDemo" defaultChecked={entry.isDemo} /> Contenido de demostración
        </label>
      </aside>
    </form>
  );
}
