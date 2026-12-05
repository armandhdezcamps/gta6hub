import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { GuidesIndex } from './GuidesIndex';

export const metadata: Metadata = pageMetadata({
  title: 'Guías de GTA 6: misiones, coleccionables, localizaciones y consejos',
  description:
    'Guías de GTA VI en español con nivel de spoilers indicado: misiones principales y secundarias, coleccionables, regiones de Leónida, exploración y consejos.',
  path: '/guias',
  kicker: 'Guías',
});

export default function GuiasPage() {
  return <GuidesIndex />;
}
