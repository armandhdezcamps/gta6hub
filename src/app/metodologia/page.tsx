import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { VERIFICATION_META, SPOILER_META } from '@/lib/taxonomy';
import { VERIFICATIONS, SPOILERS } from '@/lib/types';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';
import { SpoilerBadge, VerificationBadge } from '@/components/ui/Badges';

export const metadata: Metadata = pageMetadata({
  title: 'Metodología y política editorial',
  description: 'Cómo verifica GTA6HUB la información: etiquetas de verificación, niveles de spoiler, fuentes, imágenes y correcciones.',
  path: '/metodologia',
});

export default function MetodologiaPage() {
  return (
    <>
      <SectionMasthead
        crumbs={[{ name: 'Metodología', path: '/metodologia' }]}
        kicker="Política editorial"
        title="Cómo trabajamos"
        lede="Distinguir lo que sabemos de lo que suponemos. Todo lo que publicamos lleva una etiqueta que lo dice."
      />
      <div className="wrap section">
        <div className="prose">
          <h2>Etiquetas de verificación</h2>
          <ul>
            {VERIFICATIONS.map((v) => (
              <li key={v}>
                <VerificationBadge value={v} long /> — {VERIFICATION_META[v].description}
              </li>
            ))}
          </ul>
          <h2>Niveles de spoiler</h2>
          <ul>
            {SPOILERS.map((s) => (
              <li key={s}>
                <SpoilerBadge value={s} /> — {SPOILER_META[s].description}
              </li>
            ))}
          </ul>
          <h2>Fuentes</h2>
          <p>
            Cada noticia y cada expediente cita sus fuentes al final. Damos prioridad a los canales oficiales de Rockstar Games (su Newswire y la web
            oficial del juego). Cuando un dato procede de la prensa o de documentación comunitaria, lo decimos y lo etiquetamos según el grado de
            confirmación.
          </p>
          <h2>Datos pendientes</h2>
          <p>
            No rellenamos huecos. Si un dato no está confirmado —la estadística de un vehículo, la posición exacta de un lugar, cómo se consigue un
            objeto— la ficha lo muestra como <em>pendiente</em> en lugar de estimarlo. Las categorías del mapa sin ubicaciones verificadas aparecen vacías
            y marcadas como pendientes.
          </p>
          <h2>Ubicaciones del mapa</h2>
          <p>
            La base del mapa es el póster oficial de Leónida publicado por Rockstar. Cada marcador corresponde a un rótulo impreso en ese póster y se
            sitúa sobre él con su cuadrícula oficial (columnas 1–9, filas A–M). El póster no es un plano georreferenciado del juego: por eso la
            precisión se declara siempre (<em>aproximada</em> para un rótulo puntual, <em>zona</em> para regiones y condados) y nunca se presenta como
            una coordenada exacta de partida.
          </p>
          <h2>Imágenes</h2>
          <p>
            Usamos capturas, ilustraciones y el mapa que Rockstar Games publica en su galería oficial de GTA VI, siempre con el crédito «Imagen: Rockstar
            Games» y sin alterarlas ni añadirles nuestra marca. Los derechos son de Rockstar Games: su uso aquí es editorial y está pendiente de una
            confirmación expresa de permisos, por lo que todo ese material puede retirarse con un solo ajuste de configuración. No usamos imágenes de
            otras webs ni de bases de datos de terceros sin permiso. Las imágenes que suben los editores llevan su crédito y su licencia.
          </p>
          <h2>Correcciones</h2>
          <p>
            Si un dato cambia o nos equivocamos, corregimos la pieza y actualizamos su fecha de actualización. Los cambios importantes se explican en
            el propio texto.
          </p>
          <h2>Independencia</h2>
          <p>
            GTA6HUB no tiene relación con Rockstar Games ni con Take-Two Interactive, y no recibe compensación por su cobertura.
          </p>
        </div>
      </div>
    </>
  );
}
