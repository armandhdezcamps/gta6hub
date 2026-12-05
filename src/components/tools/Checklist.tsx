'use client';

import { useEffect, useState } from 'react';
import { useToast } from '@/components/providers/Toaster';
import { Icon } from '@/components/ui/Icon';
import styles from './Tools.module.css';

interface Item {
  id: number;
  label: string;
  done: boolean;
}

const LS_KEY = 'hub.checklist.v1';

/** Checklist personal: servidor con sesión, localStorage sin ella. */
export function Checklist({ signedIn, initial }: { signedIn: boolean; initial: Item[] }) {
  const [items, setItems] = useState<Item[]>(initial);
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (signedIn) return;
    try {
      const raw = window.localStorage.getItem(LS_KEY);
      if (raw) setItems(JSON.parse(raw) as Item[]);
    } catch {
      /* almacenamiento no disponible */
    }
  }, [signedIn]);

  const persistLocal = (next: Item[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(next));
    } catch {
      /* sin almacenamiento */
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = label.trim();
    if (!text) return;
    if (text.length > 140) {
      toast('Máximo 140 caracteres por tarea.', 'error');
      return;
    }
    if (!signedIn) {
      persistLocal([{ id: Date.now(), label: text, done: false }, ...items]);
      setLabel('');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setItems((cur) => [data.item, ...cur]);
      setLabel('');
    } catch (err) {
      toast((err as Error).message || 'No se ha podido añadir la tarea.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (item: Item) => {
    const next = items.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i));
    if (!signedIn) return persistLocal(next);
    setItems(next);
    const res = await fetch(`/api/checklist/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: !item.done }),
    }).catch(() => null);
    if (!res?.ok) {
      setItems(items);
      toast('No se ha podido guardar el cambio.', 'error');
    }
  };

  const remove = async (item: Item) => {
    const next = items.filter((i) => i.id !== item.id);
    if (!signedIn) return persistLocal(next);
    setItems(next);
    const res = await fetch(`/api/checklist/${item.id}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' } }).catch(
      () => null,
    );
    if (!res?.ok) {
      setItems(items);
      toast('No se ha podido borrar la tarea.', 'error');
    }
  };

  const pending = items.filter((i) => !i.done);
  const done = items.filter((i) => i.done);

  return (
    <div className={styles.checklist}>
      <form onSubmit={add} className={styles.addForm}>
        <label className="sr-only" htmlFor="nueva-tarea">
          Nueva tarea
        </label>
        <input
          id="nueva-tarea"
          className="input"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Ej.: Visitar Mount Kalaga al amanecer"
          maxLength={140}
        />
        <button type="submit" className="btn btn--primary" disabled={busy || !label.trim()}>
          <Icon name="plus" size={16} /> Añadir
        </button>
      </form>
      {items.length === 0 ? (
        <p className={styles.empty}>Tu lista está vacía. Apunta lo que quieras hacer en tu próxima sesión.</p>
      ) : (
        <ul role="list" className={styles.items}>
          {[...pending, ...done].map((item) => (
            <li key={item.id} className={styles.task} data-done={item.done || undefined}>
              <label className={styles.taskLabel}>
                <input type="checkbox" checked={item.done} onChange={() => toggle(item)} />
                <span>{item.label}</span>
              </label>
              <button type="button" className={styles.taskDelete} onClick={() => remove(item)} aria-label={`Borrar «${item.label}»`}>
                <Icon name="trash" size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="t-meta">
        {pending.length} pendientes · {done.length} hechas
      </p>
    </div>
  );
}
