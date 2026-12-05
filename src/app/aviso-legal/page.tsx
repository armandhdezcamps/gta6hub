import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';

export const metadata: Metadata = pageMetadata({
  title: 'Aviso legal',
  description: 'Aviso legal de GTA6HUB: titularidad, propiedad intelectual y uso del sitio.',
  path: '/aviso-legal',
});

export default function AvisoLegalPage() {
  return (
    <>
      <SectionMasthead crumbs={[{ name: 'Aviso legal', path: '/aviso-legal' }]} kicker="Legal" title="Aviso legal" />
      <div className="wrap section">
        <div className="prose">
          <div className="md-note">
            <p>
              <strong>Pendiente de completar por el titular del sitio:</strong> nombre o razón social, NIF, domicilio y correo de contacto, como exige
              el artículo 10 de la LSSI-CE. No los inventamos: debe aportarlos la persona o entidad responsable antes de publicar la web.
            </p>
          </div>
          <h2>Naturaleza del sitio</h2>
          <p>
            GTA6HUB es un proyecto editorial independiente de información sobre videojuegos. No tiene relación con Rockstar Games ni con Take-Two
            Interactive. Grand Theft Auto, Grand Theft Auto VI y sus logotipos son marcas registradas de sus titulares; aquí se mencionan con fines
            informativos.
          </p>
          <h2>Propiedad intelectual</h2>
          <p>
            Los textos, el diseño, las ilustraciones y el código de GTA6HUB son obra propia. Las imágenes de terceros se publican con licencia y con
            su crédito correspondiente.
          </p>
          <h2>Contenido de usuarios</h2>
          <p>
            Cada usuario responde de lo que publica. Podemos retirar contenido que incumpla las normas de la comunidad o la ley, y suspender las
            cuentas responsables.
          </p>
        </div>
      </div>
    </>
  );
}
