import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Icon } from '@/components/ui/Icon';
import styles from './bienvenida.module.css';

export const metadata: Metadata = { title: 'Bienvenida', robots: { index: false } };

/** Pantalla de bienvenida tras crear la cuenta: tres acciones reales para empezar. */
export default async function WelcomePage() {
  const user = await requireUser('/bienvenida');
  const steps = [
    { href: '/mapa', title: 'Explora el mapa oficial', text: 'Marca los lugares que visites: tu progreso queda guardado en tu cuenta.', icon: 'pin' as const },
    { href: '/herramientas', title: 'Prepara tu checklist', text: 'Apunta lo que quieres hacer en tu próxima sesión y táchalo al terminar.', icon: 'check' as const },
    { href: '/comunidad', title: 'Participa en la comunidad', text: 'Comparte descubrimientos y teorías. Los spoilers, siempre avisados.', icon: 'message' as const },
  ];
  return (
    <section className={`wrap ${styles.page}`}>
      <BrandLogo variant="primary" height={150} priority />
      <h1 className="t-display">Bienvenido, {user.username}.</h1>
      <p className="t-lead">Tu cuenta está lista. Esto es lo que puedes hacer a partir de ahora:</p>
      <ol role="list" className={styles.steps}>
        {steps.map((s, i) => (
          <li key={s.href}>
            <Link href={s.href} className={styles.step}>
              <span className={styles.stepNum}>{i + 1}</span>
              <span className={styles.stepBody}>
                <span className={styles.stepTitle}>
                  <Icon name={s.icon} size={18} /> {s.title}
                </span>
                <span className="t-small t-muted">{s.text}</span>
              </span>
              <Icon name="arrowRight" size={18} />
            </Link>
          </li>
        ))}
      </ol>
      <Link href="/perfil" className="link-arrow">
        Ir a mi perfil <Icon name="arrowRight" size={14} />
      </Link>
    </section>
  );
}
