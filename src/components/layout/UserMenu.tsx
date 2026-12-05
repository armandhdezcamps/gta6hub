'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { logoutAction } from '@/app/actions/auth';
import { Icon } from '@/components/ui/Icon';
import styles from './UserMenu.module.css';

export function UserMenu({ username, staff }: { username: string; staff: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={styles.root} ref={ref}>
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={styles.avatar} aria-hidden="true">
          {username.slice(0, 1).toUpperCase()}
        </span>
        <span className={styles.name}>{username}</span>
        <Icon name="chevronDown" size={14} />
      </button>
      {open && (
        <div id={menuId} className={styles.menu}>
          <Link href="/perfil" className={styles.item} onClick={() => setOpen(false)}>
            <Icon name="user" size={16} /> Mi perfil
          </Link>
          <Link href="/herramientas" className={styles.item} onClick={() => setOpen(false)}>
            <Icon name="check" size={16} /> Mi progreso
          </Link>
          <Link href="/comunidad/nuevo" className={styles.item} onClick={() => setOpen(false)}>
            <Icon name="plus" size={16} /> Publicar en comunidad
          </Link>
          {staff && (
            <Link href="/admin" className={styles.item} onClick={() => setOpen(false)}>
              <Icon name="shield" size={16} /> Administración
            </Link>
          )}
          <form action={logoutAction} className={styles.logout}>
            <button type="submit" className={styles.item}>
              <Icon name="logout" size={16} /> Cerrar sesión
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
