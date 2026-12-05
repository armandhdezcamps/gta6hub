import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { pageMetadata } from '@/lib/seo';
import { MapPage } from './MapPage';

export const metadata: Metadata = pageMetadata({
  title: 'Mapa interactivo de GTA 6: Leónida lugar a lugar',
  description:
    'Mapa interactivo de GTA VI sobre el póster oficial de Leónida: las seis regiones, barrios, aguas, carreteras y negocios con su fuente y su nivel de evidencia. Filtros, búsqueda y seguimiento de progreso.',
  path: '/mapa',
  kicker: 'Mapa',
});

export default async function Mapa({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lugar = (await searchParams).lugar;
  if (typeof lugar === 'string' && /^[a-z0-9-]+$/.test(lugar)) redirect(`/mapa/${lugar}`);
  return <MapPage />;
}
