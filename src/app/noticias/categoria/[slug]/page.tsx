import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCategory, hasIndexableEntries } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';
import { parsePage } from '@/components/ui/Pagination';
import { NewsIndex } from '../../NewsIndex';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const SEO: Record<string, { title: string; description: string }> = {
  actualizaciones: {
    title: 'Actualizaciones de GTA 6: parches y notas oficiales',
    description: 'Registro de actualizaciones y parches de GTA VI con sus notas oficiales y la fecha de cada cambio.',
  },
  oficial: {
    title: 'Comunicados oficiales de Rockstar sobre GTA 6',
    description: 'Todos los anuncios oficiales de Rockstar Games sobre GTA VI, con enlace a la fuente original.',
  },
  analisis: {
    title: 'Análisis de GTA 6: contexto y lectura editorial',
    description: 'Piezas de contexto sobre GTA VI que separan los hechos verificados de la opinión.',
  },
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategory('news', slug);
  if (!cat) return {};
  const page = parsePage((await searchParams).pagina);
  const seo = SEO[slug] ?? { title: `${cat.name} · Noticias de GTA 6`, description: cat.description };
  const base = `/noticias/categoria/${slug}`;
  return pageMetadata({
    ...seo,
    title: page > 1 ? `${seo.title} · Página ${page}` : seo.title,
    path: page > 1 ? `${base}?pagina=${page}` : base,
    kicker: cat.name,
    noindex: !hasIndexableEntries('news', { category: slug }),
  });
}

export default async function NewsCategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const cat = getCategory('news', slug);
  if (!cat) notFound();
  return <NewsIndex category={cat} page={parsePage((await searchParams).pagina)} />;
}
