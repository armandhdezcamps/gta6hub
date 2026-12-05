import Link from 'next/link';
import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/auth';
import { listEntries } from '@/lib/content';
import { getChecklist } from '@/lib/marks';
import { pageMetadata } from '@/lib/seo';
import { entryHref } from '@/lib/taxonomy';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { Checklist } from '@/components/tools/Checklist';
import { MissionTracker, ProgressOverview, RegionChecklist } from '@/components/tools/ProgressOverview';
import { Icon } from '@/components/ui/Icon';
import styles from './herramientas.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Herramientas de jugador de GTA 6: progreso, misiones y checklist',
  description: 'Sigue tu progreso en GTA VI: regiones visitadas, coleccionables, misiones completadas y una checklist personal sincronizada.',
  path: '/herramientas',
  kicker: 'Herramientas',
});

export default async function HerramientasPage() {
  const user = await getCurrentUser();
  const locations = listEntries({ type: 'location', limit: 1000 });
  const ref = (e: (typeof locations)[number]) => ({ id: e.id, slug: e.slug, title: e.title, href: entryHref(e.type, e.slug) });
  const regions = locations.filter((l) => l.category?.slug === 'regiones').map(ref);
  const places = locations.filter((l) => ['ciudades', 'lugares-de-interes', 'secretos', 'otros'].includes(l.category?.slug ?? '')).map(ref);
  const collectibles = locations.filter((l) => l.category?.slug === 'coleccionables').map(ref);
  const missions = [
    ...listEntries({ type: 'guide', category: 'misiones-principales', order: 'position' }),
    ...listEntries({ type: 'guide', category: 'misiones-secundarias', order: 'position' }),
  ].map((m) => ({ ...ref(m), category: m.category?.name ?? '' }));

  return (
    <>
      <SectionMasthead
        crumbs={[{ name: 'Herramientas', path: '/herramientas' }]}
        kicker="Herramientas de jugador"
        title="Tu partida, en orden"
        lede={
          user
            ? `Progreso de ${user.username}, sincronizado con tu cuenta.`
            : 'Funciona sin cuenta: el progreso se guarda en este navegador. Con una cuenta lo tendrás en todos tus dispositivos.'
        }
        aside={
          !user ? (
            <div className="cluster">
              <Link href="/registro?next=/herramientas" className="btn btn--primary">
                Crear cuenta
              </Link>
              <Link href="/entrar?next=/herramientas" className="btn">
                Entrar
              </Link>
            </div>
          ) : undefined
        }
      />
      <div className={`wrap ${styles.body}`}>
        <section aria-labelledby="progreso">
          <h2 id="progreso" className="sr-only">
            Progreso
          </h2>
          <ProgressOverview regions={regions} places={places} collectibles={collectibles} missions={missions} />
        </section>

        <div className={styles.columns}>
          <section className={styles.panel} aria-labelledby="checklist">
            <header className={styles.panelHead}>
              <h2 id="checklist" className="t-h2">
                Checklist
              </h2>
              <p className="t-small t-muted">Tus tareas pendientes para la próxima sesión.</p>
            </header>
            <Checklist signedIn={!!user} initial={user ? getChecklist(user.id) : []} />
          </section>

          <div className={styles.side}>
            <section className={styles.panel} aria-labelledby="regiones">
              <header className={styles.panelHead}>
                <h2 id="regiones" className="t-h3">
                  Exploración de regiones
                </h2>
                <Link href="/mapa" className="link-arrow">
                  Mapa <Icon name="arrowRight" size={14} />
                </Link>
              </header>
              <RegionChecklist regions={regions} />
            </section>
            <section className={styles.panel} aria-labelledby="misiones">
              <header className={styles.panelHead}>
                <h2 id="misiones" className="t-h3">
                  Seguimiento de misiones
                </h2>
                <Link href="/guias/categoria/misiones-principales" className="link-arrow">
                  Guías <Icon name="arrowRight" size={14} />
                </Link>
              </header>
              <MissionTracker missions={missions} />
            </section>
            <section className={styles.panel} aria-labelledby="otras">
              <header className={styles.panelHead}>
                <h2 id="otras" className="t-h3">
                  Más herramientas
                </h2>
              </header>
              <ul role="list" className={styles.toolLinks}>
                <li>
                  <Link href="/garaje/comparar">
                    <Icon name="compare" size={18} /> Comparador de vehículos
                  </Link>
                </li>
                <li>
                  <Link href="/coleccionables">
                    <Icon name="layers" size={18} /> Coleccionables por región
                  </Link>
                </li>
                <li>
                  <Link href={user ? '/perfil' : '/entrar?next=/perfil'}>
                    <Icon name="bookmark" size={18} /> Favoritos y estadísticas
                  </Link>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
