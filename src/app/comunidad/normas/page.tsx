import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { AUTO_HIDE_REPORTS } from '@/lib/community';
import styles from '../comunidad.module.css';

export const metadata: Metadata = pageMetadata({
  title: 'Normas de la comunidad',
  description: 'Cómo participar en la comunidad de GTA6HUB: spoilers, fuentes, respeto y moderación.',
  path: '/comunidad/normas',
});

export default function NormasPage() {
  return (
    <>
      <SectionMasthead
        crumbs={[
          { name: 'Comunidad', path: '/comunidad' },
          { name: 'Normas', path: '/comunidad/normas' },
        ]}
        kicker="Comunidad"
        title="Normas de la comunidad"
        lede="Pocas y claras. Existen para que lo que se publica aquí sea útil y fiable, y para que nadie se lleve un spoiler sin querer."
      />
      <div className={`wrap ${styles.rules}`}>
        <div className="prose">
          <h2>1. Spoilers, siempre avisados</h2>
          <p>Si tu publicación o comentario revela algo de la historia, empieza con la palabra «SPOILER» y di de qué parte del juego se trata.</p>
          <h2>2. Separa lo que sabes de lo que crees</h2>
          <p>
            Publica como <strong>descubrimiento</strong> solo lo que hayas visto en el juego, y explica cómo puede comprobarse. Lo demás es una{' '}
            <strong>teoría</strong>, y se presenta como tal.
          </p>
          <h2>3. Respeto</h2>
          <p>No se permiten insultos, acoso, discriminación ni ataques personales. Discute ideas, no personas.</p>
          <h2>4. Nada de filtraciones ni piratería</h2>
          <p>No compartas material filtrado, enlaces a copias ilegales ni herramientas para hacer trampas en modos en línea.</p>
          <h2>5. Privacidad</h2>
          <p>No publiques datos personales tuyos ni de otras personas.</p>
          <h2>Cómo moderamos</h2>
          <ul>
            <li>Cualquier usuario registrado puede denunciar una publicación o un comentario.</li>
            <li>
              Con {AUTO_HIDE_REPORTS} denuncias de usuarios distintos, el contenido se oculta de forma automática hasta que moderación lo revisa.
            </li>
            <li>Moderación puede restaurar, ocultar o eliminar contenido y suspender cuentas. Todas sus acciones quedan registradas.</li>
            <li>Los descubrimientos que la comunidad reproduce pasan a la sección de Secretos con la etiqueta «Verificado por la comunidad».</li>
          </ul>
        </div>
      </div>
    </>
  );
}
