import Link from 'next/link';
import { can, getCurrentUser } from '@/lib/auth';
import { LAUNCH_DATE } from '@/lib/taxonomy';
import { dayNumberSince } from '@/lib/format';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { NAV } from './nav';
import { NavLinks } from './NavLinks';
import { SearchDialog } from './SearchDialog';
import { UserMenu } from './UserMenu';
import { MobileMenu } from './MobileMenu';
import styles from './Header.module.css';

export async function Header() {
  const user = await getCurrentUser();
  const day = dayNumberSince(LAUNCH_DATE);
  const staff = can(user, 'admin.access');

  return (
    <>
      <div className={styles.strip}>
        <div className={`wrap ${styles.stripInner}`}>
          <p className={styles.stripStatus}>
            <span className={styles.live} aria-hidden="true" />
            <span className={styles.long}>GTA VI a la venta desde el 19.11.2026</span>
            <span className={styles.short}>A la venta</span>
            <span className={styles.sep} aria-hidden="true">/</span>
            <span className={styles.platforms}>PS5 · Xbox Series X|S</span>
          </p>
          {day > 0 && (
            <p className={styles.stripDay}>
              Día <span className="t-num">{day}</span> en Leónida
            </p>
          )}
        </div>
      </div>
      <header className={styles.header}>
        <div className={`wrap ${styles.inner}`}>
          <Link href="/" className={styles.brand} aria-label="GTA6HUB — portada">
            <BrandLogo variant="horizontal" height={30} priority decorative />
          </Link>
          <NavLinks items={NAV} />
          <div className={styles.actions}>
            <SearchDialog />
            {user ? (
              <UserMenu username={user.username} staff={staff} />
            ) : (
              <Link href="/entrar" className={`btn btn--sm ${styles.signin}`}>
                Entrar
              </Link>
            )}
            <MobileMenu items={NAV} signedIn={!!user} username={user?.username} staff={staff} />
          </div>
        </div>
      </header>
    </>
  );
}
