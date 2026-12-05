'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { logoutAction } from '@/app/actions/auth';
import { Icon } from '@/components/ui/Icon';
import type { NavItem } from './nav';
import styles from './MobileMenu.module.css';

export function MobileMenu({
  items,
  signedIn,
  username,
  staff,
}: {
  items: NavItem[];
  signedIn: boolean;
  username?: string;
  staff: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="menu-movil"
        aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={open ? 'close' : 'menu'} size={22} />
      </button>
      <div id="menu-movil" className={styles.sheet} data-open={open || undefined} hidden={!open}>
        <nav aria-label="Principal (móvil)">
          <ol role="list" className={styles.list}>
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link href={item.href} className={styles.link} aria-current={active ? 'page' : undefined}>
                    <span className={styles.label}>{item.label}</span>
                    <span className={styles.hint}>{item.hint}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>
        <div className={styles.account}>
          {signedIn ? (
            <>
              <p className="t-label">Sesión iniciada como {username}</p>
              <div className={styles.accountLinks}>
                <Link href="/perfil" className="btn btn--sm">
                  Mi perfil
                </Link>
                <Link href="/herramientas" className="btn btn--sm">
                  Mi progreso
                </Link>
                {staff && (
                  <Link href="/admin" className="btn btn--sm">
                    Administración
                  </Link>
                )}
                <form action={logoutAction}>
                  <button type="submit" className="btn btn--sm btn--ghost">
                    Cerrar sesión
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className={styles.accountLinks}>
              <Link href="/entrar" className="btn btn--primary">
                Entrar
              </Link>
              <Link href="/registro" className="btn">
                Crear cuenta
              </Link>
              <Link href="/herramientas" className="btn btn--ghost">
                Herramientas
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
