import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { parsePage } from '@/components/ui/Pagination';
import { NewsIndex } from './NewsIndex';

export const metadata: Metadata = pageMetadata({
  title: 'Noticias de GTA 6: lanzamiento, actualizaciones y comunicados',
  description:
    'Actualidad de GTA VI en español: comunicados oficiales de Rockstar, actualizaciones, parches y análisis, siempre con la fuente y separando lo oficial de los rumores.',
  path: '/noticias',
  kicker: 'Noticias',
});

export default async function NoticiasPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const page = parsePage((await searchParams).pagina);
  return <NewsIndex page={page} />;
}
