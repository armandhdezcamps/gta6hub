import type { Metadata } from 'next';
import { getEntry } from '@/lib/content';
import { entryMetadata } from '@/lib/seo';
import { loadEntry } from '@/lib/page-data';
import type { LocationData } from '@/lib/types';
import { MapPage } from '../MapPage';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getEntry('location', (await params).slug);
  if (!entry) return {};
  const meta = entryMetadata(entry);
  return { ...meta, title: entry.category?.slug === 'regiones' ? `${entry.title} en el mapa de GTA 6` : entry.title };
}

export default async function MapLocationPage({ params }: Props) {
  const { slug } = await params;
  const { entry } = await loadEntry<LocationData>('location', slug);
  return <MapPage initialSlug={entry.slug} focus={entry} />;
}
