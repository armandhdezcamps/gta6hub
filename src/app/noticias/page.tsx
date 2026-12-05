import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import { parsePage } from '@/components/ui/Pagination';
import { NewsIndex } from './NewsIndex';

type Search = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const TITLE = 'Noticias de GTA 6: lanzamiento, actualizaciones y comunicados';

// Cada página del archivo es canónica de sí misma (no de la primera), para que se indexen las noticias antiguas.
export async function generateMetadata({ searchParams }: Search): Promise<Metadata> {
  const page = parsePage((await searchParams).pagina);
  return pageMetadata({
    title: page > 1 ? `${TITLE} · Página ${page}` : TITLE,
    description:
      'Actualidad de GTA VI en español: comunicados oficiales de Rockstar, actualizaciones, parches y análisis, siempre con la fuente y separando lo oficial de los rumores.',
    path: page > 1 ? `/noticias?pagina=${page}` : '/noticias',
    kicker: 'Noticias',
  });
}

export default async function NoticiasPage({ searchParams }: Search) {
  const page = parsePage((await searchParams).pagina);
  return <NewsIndex page={page} />;
}
