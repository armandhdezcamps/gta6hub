'use client';

import { useSyncExternalStore } from 'react';

/** Selección del comparador (máx. 3), persistida en localStorage y compartida entre componentes. */
const KEY = 'hub.compare.v1';
export const MAX_COMPARE = 3;
const listeners = new Set<() => void>();
let cache: string[] | null = null;
const EMPTY: string[] = [];

function read(): string[] {
  if (cache) return cache;
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    cache = Array.isArray(v) ? v.filter((s) => typeof s === 'string').slice(0, MAX_COMPARE) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: string[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* sin almacenamiento: la selección vive en memoria */
  }
  listeners.forEach((l) => l());
}

export function useCompare() {
  const list = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === KEY) {
          cache = null;
          cb();
        }
      };
      window.addEventListener('storage', onStorage);
      return () => {
        listeners.delete(cb);
        window.removeEventListener('storage', onStorage);
      };
    },
    read,
    () => EMPTY,
  );
  return {
    list,
    has: (slug: string) => list.includes(slug),
    toggle: (slug: string) => {
      if (list.includes(slug)) write(list.filter((s) => s !== slug));
      else if (list.length < MAX_COMPARE) write([...list, slug]);
      else return false;
      return true;
    },
    clear: () => write([]),
    set: (slugs: string[]) => write(slugs.slice(0, MAX_COMPARE)),
  };
}
