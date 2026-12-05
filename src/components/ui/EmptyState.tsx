import Link from 'next/link';
import styles from './EmptyState.module.css';

/** Estado vacío: explica por qué no hay nada y qué puede hacer el usuario. Solo tipografía. */
export function EmptyState({
  title,
  children,
  action,
  tone = 'neutral',
}: {
  title: string;
  children?: React.ReactNode;
  action?: { href: string; label: string };
  tone?: 'neutral' | 'pending';
}) {
  return (
    <div className={styles.empty} data-tone={tone}>
      <p className={styles.title}>{title}</p>
      {children && <div className={styles.text}>{children}</div>}
      {action && (
        <Link href={action.href} className="link-arrow">
          {action.label} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}
