import type { Metadata } from 'next';
import type { Entry } from './types';
import { entryHref, TYPE_LABELS, TYPE_ROUTES } from './taxonomy';

export const SITE_NAME = 'GTA6HUB';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
export const SITE_DESCRIPTION =
  'Publicación independiente de GTA VI en español: el mapa oficial de Leónida navegable, guías sin spoilers, personajes, vehículos, descubrimientos verificados y noticias con fuentes.';

export function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Imagen Open Graph tipográfica generada en /og. */
export function ogImage(title: string, kicker?: string) {
  const params = new URLSearchParams({ t: title.slice(0, 120) });
  if (kicker) params.set('k', kicker.slice(0, 40));
  return `/og?${params.toString()}`;
}

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  kicker?: string;
  type?: 'website' | 'article';
  publishedTime?: string | null;
  modifiedTime?: string | null;
  noindex?: boolean;
}

export function pageMetadata(input: PageMetaInput): Metadata {
  const image = ogImage(input.title, input.kicker);
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: input.path },
    robots: input.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: input.type ?? 'website',
      title: input.title,
      description: input.description,
      url: input.path,
      siteName: SITE_NAME,
      locale: 'es_ES',
      images: [{ url: image, width: 1200, height: 630, alt: input.title }],
      ...(input.type === 'article'
        ? { publishedTime: input.publishedTime ?? undefined, modifiedTime: input.modifiedTime ?? undefined }
        : {}),
    },
    twitter: { card: 'summary_large_image', title: input.title, description: input.description, images: [image] },
  };
}

export function entryMetadata(entry: Entry<object>): Metadata {
  const path = entryHref(entry.type, entry.slug);
  return pageMetadata({
    title: entry.seoTitle ?? entry.title,
    description: entry.seoDescription ?? entry.excerpt,
    path,
    kicker: entry.kicker || TYPE_LABELS[entry.type].singular,
    type: entry.type === 'news' || entry.type === 'guide' ? 'article' : 'website',
    publishedTime: entry.publishedAt,
    modifiedTime: entry.updatedAt,
    noindex: entry.isDemo || entry.status !== 'published',
  });
}

/* ---------------- Datos estructurados (schema.org) ---------------- */

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'es',
    description: SITE_DESCRIPTION,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/buscar?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function articleJsonLd(entry: Entry<object>) {
  const url = absoluteUrl(entryHref(entry.type, entry.slug));
  return {
    '@context': 'https://schema.org',
    '@type': entry.type === 'news' ? 'NewsArticle' : 'Article',
    headline: entry.title,
    description: entry.excerpt,
    inLanguage: 'es',
    mainEntityOfPage: url,
    url,
    datePublished: entry.publishedAt ?? entry.createdAt,
    dateModified: entry.updatedAt,
    image: [absoluteUrl(entry.cover ? `/media/${entry.cover.file}` : ogImage(entry.title, entry.kicker))],
    author: { '@type': 'Organization', name: `Redacción de ${SITE_NAME}`, url: absoluteUrl('/metodologia') },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    about: { '@type': 'VideoGame', name: 'Grand Theft Auto VI' },
    ...(entry.sources.some((s) => s.url) ? { citation: entry.sources.filter((s) => s.url).map((s) => s.url) } : {}),
  };
}

export function collectionJsonLd(name: string, path: string, entries: Entry<object>[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: absoluteUrl(path),
    inLanguage: 'es',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: entries.slice(0, 30).map((e, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: absoluteUrl(entryHref(e.type, e.slug)),
        name: e.title,
      })),
    },
  };
}

export function sectionPath(type: Entry['type']) {
  return TYPE_ROUTES[type];
}
