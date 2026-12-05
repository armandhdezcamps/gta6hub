import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { GuidesIndex } from './GuidesIndex';

export const metadata: Metadata = pageMetadata({
  title: 'Guías de GTA 6 en español: Leónida, primeros pasos y consejos',
  description:
    'Guías de GTA VI en español con el nivel de spoilers indicado: las regiones de Leónida, lo esencial antes de empezar y cómo seguir tu progreso. Las de misiones y coleccionables llegarán con información comprobada.',
  path: '/guias',
  kicker: 'Guías',
});

export default function GuiasPage() {
  return <GuidesIndex />;
}
