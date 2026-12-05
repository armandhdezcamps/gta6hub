import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { NewPostForm } from './NewPostForm';
import styles from '../comunidad.module.css';

export const metadata: Metadata = { title: 'Nueva publicación', robots: { index: false } };

export default async function NewPostPage() {
  await requireUser('/comunidad/nuevo');
  return (
    <>
      <SectionMasthead
        crumbs={[
          { name: 'Comunidad', path: '/comunidad' },
          { name: 'Nueva publicación', path: '/comunidad/nuevo' },
        ]}
        kicker="Comunidad"
        title="Nueva publicación"
        lede="Cuanto más concreta, más útil: qué has visto, dónde, cuándo y cómo puede comprobarse."
      />
      <div className={`wrap ${styles.formWrap}`}>
        <NewPostForm />
        <aside className={styles.tips} aria-label="Consejos">
          <p className="t-label">Antes de publicar</p>
          <ul role="list">
            <li>
              <strong>Descubrimiento:</strong> algo que has visto en el juego. Indica la región y cómo reproducirlo.
            </li>
            <li>
              <strong>Teoría:</strong> una interpretación. Se mostrará siempre como teoría, nunca como hecho.
            </li>
            <li>
              <strong>Pregunta:</strong> busca antes en el buscador por si ya está respondida.
            </li>
            <li>Si tu texto revela algo de la historia, avísalo al principio con la palabra «SPOILER».</li>
            <li>Nada de filtraciones, datos personales ni enlaces a contenido pirata.</li>
          </ul>
        </aside>
      </div>
    </>
  );
}
