import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { pageMetadata } from '@/lib/seo';
import { MapPage } from './MapPage';

export const metadata: Metadata = pageMetadata({
  title: 'Mapa de GTA 6 interactivo: Leónida, regiones y coleccionables',
  description:
    'Mapa interactivo de GTA VI con las seis regiones de Leónida: Vice City, Leonida Keys, Grassrivers, Port Gellhorn, Ambrosia y Mount Kalaga. Filtros, búsqueda y seguimiento de progreso.',
  path: '/mapa',
  kicker: 'Mapa',
});

export default async function Mapa({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lugar = (await searchParams).lugar;
  if (typeof lugar === 'string' && /^[a-z0-9-]+$/.test(lugar)) redirect(`/mapa/${lugar}`);
  return <MapPage />;
}
