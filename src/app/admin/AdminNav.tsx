'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { TYPE_LABELS } from '@/lib/taxonomy';
import { ENTRY_TYPES } from '@/lib/types';
import styles from './admin.module.css';

export function AdminNav({ canContent, canModerate, canUsers }: { canContent: boolean; canModerate: boolean; canUsers: boolean }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const tipo = params.get('tipo');
  const is = (href: string) => pathname === href;
  return (
    <nav aria-label="Administración" className={styles.nav}>
      <Link href="/admin" className={styles.navLink} aria-current={is('/admin') ? 'page' : undefined}>
        Resumen
      </Link>
      {canContent && (
        <>
          <p className={styles.navGroup}>Contenido</p>
          {ENTRY_TYPES.map((t) => (
            <Link
              key={t}
              href={`/admin/contenido?tipo=${t}`}
              className={styles.navLink}
              aria-current={pathname === '/admin/contenido' && tipo === t ? 'page' : undefined}
            >
              {TYPE_LABELS[t].plural === 'Mapa' ? 'Localizaciones' : TYPE_LABELS[t].plural}
            </Link>
          ))}
          <Link href="/admin/medios" className={styles.navLink} aria-current={is('/admin/medios') ? 'page' : undefined}>
            Medios
          </Link>
          <Link href="/admin/categorias" className={styles.navLink} aria-current={is('/admin/categorias') ? 'page' : undefined}>
            Categorías
          </Link>
        </>
      )}
      {(canModerate || canUsers) && <p className={styles.navGroup}>Comunidad</p>}
      {canModerate && (
        <Link href="/admin/moderacion" className={styles.navLink} aria-current={is('/admin/moderacion') ? 'page' : undefined}>
          Moderación
        </Link>
      )}
      {canUsers && (
        <>
          <Link href="/admin/usuarios" className={styles.navLink} aria-current={is('/admin/usuarios') ? 'page' : undefined}>
            Usuarios y roles
          </Link>
          <Link href="/admin/registro" className={styles.navLink} aria-current={is('/admin/registro') ? 'page' : undefined}>
            Registro de actividad
          </Link>
        </>
      )}
      <p className={styles.navGroup}>Sitio</p>
      <Link href="/" className={styles.navLink}>
        Ver la web ↗
      </Link>
    </nav>
  );
}
