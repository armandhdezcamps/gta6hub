'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Highlight } from '@/components/ui/Highlight';
import styles from './SearchDialog.module.css';

interface Result {
  id: number;
  type: string;
  typeLabel: string;
  title: string;
  excerpt: string;
  snippet: string;
  href: string;
}

const SHORTCUTS = [
  { href: '/mapa', label: 'Mapa interactivo de Leónida' },
  { href: '/guias/gta-vi-sin-spoilers-antes-de-empezar', label: 'Lo esencial, sin spoilers' },
  { href: '/personajes', label: 'Personajes' },
  { href: '/noticias', label: 'Últimas noticias' },
];

export function SearchDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [active, setActive] = useState(0);

  const open = useCallback(() => {
    dialogRef.current?.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);
  const close = useCallback(() => dialogRef.current?.close(), []);

  // Atajos: «/» y Ctrl/Cmd+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Búsqueda con espera breve y cancelación de peticiones obsoletas.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults([]);
      setState('idle');
      return;
    }
    setState('loading');
    const ctrl = new AbortController();
    const t = window.setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((data: { results: Result[] }) => {
          setResults(data.results);
          setActive(0);
          setState('done');
        })
        .catch((err: unknown) => {
          if ((err as Error).name !== 'AbortError') setState('error');
        });
    }, 160);
    return () => {
      ctrl.abort();
      window.clearTimeout(t);
    };
  }, [q]);

  const go = (href: string) => {
    close();
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!results.length) {
      if (e.key === 'Enter' && q.trim().length >= 2) go(`/buscar?q=${encodeURIComponent(q.trim())}`);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active].href);
    }
  };

  return (
    <>
      <button type="button" className={styles.trigger} onClick={open} aria-label="Buscar en GTA6HUB">
        <Icon name="search" size={17} />
        <span className={styles.triggerLabel}>Buscar</span>
        <kbd className={styles.kbd}>/</kbd>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label="Buscador"
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
      >
        <div className={styles.panel}>
          <div className={styles.field}>
            <Icon name="search" size={20} />
            <input
              ref={inputRef}
              type="search"
              className={styles.input}
              placeholder="Busca regiones, personajes, guías, noticias…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls={listId}
              aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
              aria-autocomplete="list"
              autoComplete="off"
              spellCheck={false}
            />
            {state === 'loading' && <span className="spinner" aria-label="Buscando" />}
            <button type="button" className={styles.close} onClick={close} aria-label="Cerrar buscador">
              <kbd className={styles.kbd}>Esc</kbd>
            </button>
          </div>

          <div className={styles.body}>
            {q.trim().length < 2 && (
              <div className={styles.shortcuts}>
                <p className="t-label">Accesos rápidos</p>
                <ul role="list">
                  {SHORTCUTS.map((s) => (
                    <li key={s.href}>
                      <Link href={s.href} onClick={close} className={styles.shortcut}>
                        {s.label}
                        <Icon name="arrowRight" size={16} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {state === 'done' && results.length === 0 && (
              <p className={styles.empty}>
                Sin resultados para <strong>«{q.trim()}»</strong>. Prueba con otro término o revisa la ortografía. No hace falta poner tildes.
              </p>
            )}
            {state === 'error' && <p className={styles.empty}>No hemos podido completar la búsqueda. Inténtalo de nuevo.</p>}

            {results.length > 0 && (
              <ul id={listId} role="listbox" className={styles.results} aria-label="Resultados">
                {results.map((r, i) => (
                  <li
                    key={r.id}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    className={styles.result}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(r.href)}
                  >
                    <span className={styles.resultType}>{r.typeLabel}</span>
                    <span className={styles.resultTitle}>{r.title}</span>
                    <span className={styles.resultSnippet}>
                      {r.snippet ? <Highlight text={r.snippet} /> : r.excerpt}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {q.trim().length >= 2 && (
            <div className={styles.footer}>
              <Link href={`/buscar?q=${encodeURIComponent(q.trim())}`} onClick={close} className="link-arrow">
                Ver todos los resultados <Icon name="arrowRight" size={14} />
              </Link>
              <span className="t-meta">↑↓ para moverte · Intro para abrir</span>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
