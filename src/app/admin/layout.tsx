import { Suspense } from 'react';
import type { Metadata } from 'next';
import { can, requirePermission } from '@/lib/auth';
import { ROLE_LABELS } from '@/lib/taxonomy';
import { AdminNav } from './AdminNav';
import { BrandLogo } from '@/components/brand/BrandLogo';
import styles from './admin.module.css';

export const metadata: Metadata = { title: { default: 'Administración', template: '%s · Admin GTA6HUB' }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePermission('admin.access');
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.who}>
          <BrandLogo variant="compact" height={44} />
          <p className="t-label" style={{ marginTop: 12 }}>Panel editorial</p>
          <p className={styles.whoName}>{user.username}</p>
          <p className="t-meta">{ROLE_LABELS[user.role]}</p>
        </div>
        <Suspense>
          <AdminNav
            canContent={can(user, 'content.manage')}
            canModerate={can(user, 'community.moderate')}
            canUsers={can(user, 'users.manage')}
          />
        </Suspense>
      </aside>
      <div className={styles.main}>{children}</div>
    </div>
  );
}
