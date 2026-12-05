'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { MarkKind } from '@/lib/types';
import { useToast } from './Toaster';

/**
 * Progreso del jugador (favoritos, visitados, recogidos, completados).
 * - Con sesión: la fuente de verdad es el servidor; las marcas se aplican de forma optimista.
 * - Sin sesión: se guardan en localStorage y se fusionan con la cuenta al iniciar sesión.
 */

interface MarkRef {
  entryId: number;
  kind: MarkKind;
}

interface MarksApi {
  ready: boolean;
  signedIn: boolean;
  has: (entryId: number, kind: MarkKind) => boolean;
  toggle: (entryId: number, kind: MarkKind) => Promise<void>;
  count: (kind: MarkKind, among?: number[]) => number;
}

const LS_KEY = 'hub.marks.v1';
const key = (m: MarkRef) => `${m.entryId}:${m.kind}`;

const Ctx = createContext<MarksApi | null>(null);

export function useMarks(): MarksApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useMarks debe usarse dentro de <MarksProvider>');
  return ctx;
}

function readLocal(): MarkRef[] {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    const parsed = raw ? (JSON.parse(raw) as MarkRef[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocal(set: Set<string>) {
  try {
    const list = [...set].map((k) => {
      const [id, kind] = k.split(':');
      return { entryId: Number(id), kind: kind as MarkKind };
    });
    window.localStorage.setItem(LS_KEY, JSON.stringify(list));
  } catch {
    /* almacenamiento no disponible: el progreso vive solo en memoria */
  }
}

export function MarksProvider({
  signedIn,
  initial,
  children,
}: {
  signedIn: boolean;
  initial: MarkRef[];
  children: React.ReactNode;
}) {
  const toast = useToast();
  const [marks, setMarks] = useState<Set<string>>(() => new Set(initial.map(key)));
  const [ready, setReady] = useState(signedIn);
  const merged = useRef(false);

  // Invitado: cargar de localStorage. Con sesión: fusionar lo que hubiera en local.
  useEffect(() => {
    const local = readLocal();
    if (!signedIn) {
      setMarks(new Set(local.map(key)));
      setReady(true);
      return;
    }
    if (merged.current || local.length === 0) return;
    merged.current = true;
    fetch('/api/marks/merge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ marks: local }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data: { marks: MarkRef[] }) => {
        setMarks(new Set(data.marks.map(key)));
        window.localStorage.removeItem(LS_KEY);
        toast(
          local.length === 1
            ? 'Hemos añadido a tu cuenta la marca que guardaste en este navegador.'
            : `Hemos añadido a tu cuenta las ${local.length} marcas que guardaste en este navegador.`,
          'info',
        );
      })
      .catch(() => {
        merged.current = false;
      });
  }, [signedIn, toast]);

  const has = useCallback((entryId: number, kind: MarkKind) => marks.has(`${entryId}:${kind}`), [marks]);

  const toggle = useCallback(
    async (entryId: number, kind: MarkKind) => {
      const k = `${entryId}:${kind}`;
      const on = !marks.has(k);
      const next = new Set(marks);
      if (on) next.add(k);
      else next.delete(k);
      setMarks(next);

      if (!signedIn) {
        writeLocal(next);
        return;
      }
      try {
        const res = await fetch('/api/marks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ entryId, kind, on }),
        });
        if (!res.ok) throw new Error(String(res.status));
      } catch {
        setMarks((cur) => {
          const rollback = new Set(cur);
          if (on) rollback.delete(k);
          else rollback.add(k);
          return rollback;
        });
        toast('No se ha podido guardar el cambio. Inténtalo de nuevo.', 'error');
      }
    },
    [marks, signedIn, toast],
  );

  const count = useCallback(
    (kind: MarkKind, among?: number[]) => {
      if (among) return among.filter((id) => marks.has(`${id}:${kind}`)).length;
      let n = 0;
      marks.forEach((k) => {
        if (k.endsWith(`:${kind}`)) n++;
      });
      return n;
    },
    [marks],
  );

  const api = useMemo(() => ({ ready, signedIn, has, toggle, count }), [ready, signedIn, has, toggle, count]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
