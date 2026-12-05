import type { Metadata, Viewport } from 'next';
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Toaster } from '@/components/providers/Toaster';
import { MarksProvider } from '@/components/providers/MarksProvider';
import { getCurrentUser } from '@/lib/auth';
import { getUserMarks } from '@/lib/marks';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo';
import { SOCIAL_COVER } from '@/lib/brand';
import './globals.css';

/* Tres familias (licencia SIL Open Font License, servidas localmente por next/font):
   Archivo (titulares, eje de anchura) · IBM Plex Sans (texto, interfaz y cursivas) · IBM Plex Mono (solo código, atajos de teclado y campos técnicos del panel) */
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
const plex = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-plex', display: 'swap' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — GTA 6 en español: mapa oficial, guías y noticias`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'es_ES',
    images: [{ url: SOCIAL_COVER, width: 1200, height: 630, alt: 'GTA6HUB' }],
  },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#0a0b0e',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const marks = user ? getUserMarks(user.id) : [];
  return (
    <html lang="es" className={`${archivo.variable} ${plex.variable} ${plexMono.variable}`}>
      <body>
        <a href="#contenido" className="skip-link">
          Saltar al contenido
        </a>
        <Toaster>
          <MarksProvider signedIn={!!user} initial={marks}>
            <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
              <Header />
              <main id="contenido" style={{ flex: 1 }}>
                {children}
              </main>
              <Footer />
            </div>
          </MarksProvider>
        </Toaster>
      </body>
    </html>
  );
}
