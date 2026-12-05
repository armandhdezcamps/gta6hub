import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCategory, hasIndexableEntries } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';
import { GuidesIndex, NO_SPOILERS } from '../../GuidesIndex';

type Props = { params: Promise<{ slug: string }> };

const SEO: Record<string, { title: string; description: string }> = {
  'misiones-principales': {
    title: 'Misiones de GTA 6: guía de la historia principal',
    description: 'Guías de las misiones principales de GTA VI, con nivel de spoilers indicado y recorrido paso a paso.',
  },
  'misiones-secundarias': {
    title: 'Misiones secundarias de GTA 6: encargos y actividades',
    description: 'Guías de misiones secundarias, encargos y actividades opcionales de GTA VI.',
  },
  coleccionables: {
    title: 'Coleccionables de GTA 6: guías y rutas',
    description: 'Guías de coleccionables de GTA VI con rutas y seguimiento de progreso.',
  },
  localizaciones: {
    title: 'Localizaciones de GTA 6: regiones y lugares de Leónida',
    description: 'Guías de las regiones y los lugares de Leónida en GTA VI.',
  },
  'sin-spoilers': {
    title: 'Guías de GTA 6 sin spoilers',
    description: 'Guías de GTA VI que no revelan nada de la historia: consejos, regiones, plataformas y herramientas.',
  },
};

function resolve(slug: string) {
  if (slug === NO_SPOILERS.slug) return NO_SPOILERS;
  return getCategory('guide', slug) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = resolve(slug);
  if (!cat) return {};
  const seo = SEO[slug] ?? { title: `${cat.name} · Guías de GTA 6`, description: cat.description };
  const indexable =
    slug === NO_SPOILERS.slug ? hasIndexableEntries('guide', { spoiler: 'none' }) : hasIndexableEntries('guide', { category: slug });
  // Mientras la sección no tenga guías publicadas, la página sigue disponible pero no se indexa.
  return pageMetadata({ ...seo, path: `/guias/categoria/${slug}`, kicker: cat.name, noindex: !indexable });
}

export default async function GuideCategoryPage({ params }: Props) {
  const cat = resolve((await params).slug);
  if (!cat) notFound();
  return <GuidesIndex category={cat} />;
}
