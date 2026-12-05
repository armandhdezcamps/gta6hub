import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { SectionMasthead } from '@/components/editorial/SectionMasthead';

export const metadata: Metadata = pageMetadata({
  title: 'Privacidad y cookies',
  description: 'Qué datos guarda GTA6HUB, para qué y cómo ejercer tus derechos. Sin cookies de seguimiento.',
  path: '/privacidad',
});

export default function PrivacidadPage() {
  return (
    <>
      <SectionMasthead
        crumbs={[{ name: 'Privacidad', path: '/privacidad' }]}
        kicker="Legal"
        title="Privacidad y cookies"
        lede="Guardamos lo mínimo necesario para que las herramientas funcionen. Sin publicidad y sin cookies de seguimiento."
      />
      <div className="wrap section">
        <div className="prose">
          <div className="md-note">
            <p>
              <strong>Pendiente de completar por el titular del sitio:</strong> identidad del responsable del tratamiento y dirección de contacto para
              ejercer los derechos (RGPD, arts. 13 y 15–22).
            </p>
          </div>
          <h2>Qué datos guardamos</h2>
          <ul>
            <li>
              <strong>Cuenta:</strong> correo electrónico, nombre de usuario, contraseña cifrada con scrypt (nunca en texto plano) y presentación
              opcional.
            </li>
            <li>
              <strong>Progreso:</strong> lugares visitados, coleccionables, misiones completadas, favoritos y tu checklist.
            </li>
            <li>
              <strong>Comunidad:</strong> tus publicaciones, comentarios, votos y denuncias.
            </li>
          </ul>
          <h2>Cookies y almacenamiento local</h2>
          <p>
            Usamos una única cookie técnica, <code>hub_session</code>, para mantener la sesión iniciada. Es imprescindible para el servicio y por eso
            no requiere consentimiento. Si no tienes cuenta, tu progreso se guarda en el almacenamiento local de tu navegador y no sale de tu
            dispositivo.
          </p>
          <h2>Para qué los usamos</h2>
          <p>Solo para prestar el servicio: sincronizar tu progreso, mostrar tus publicaciones y moderar la comunidad. No vendemos ni cedemos datos.</p>
          <h2>Tus derechos</h2>
          <p>Puedes acceder a tus datos, rectificarlos, exportarlos o pedir que eliminemos tu cuenta y todo su contenido asociado.</p>
        </div>
      </div>
    </>
  );
}
