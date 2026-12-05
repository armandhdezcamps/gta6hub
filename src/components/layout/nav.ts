export interface NavItem {
  href: string;
  label: string;
  hint: string;
}

export const NAV: NavItem[] = [
  { href: '/noticias', label: 'Noticias', hint: 'Actualidad y comunicados' },
  { href: '/mapa', label: 'Mapa', hint: 'Leónida interactiva' },
  { href: '/guias', label: 'Guías', hint: 'Misiones, rutas y consejos' },
  { href: '/personajes', label: 'Personajes', hint: 'Quién es quién' },
  { href: '/garaje', label: 'Garaje', hint: 'Catálogo y comparador' },
  { href: '/secretos', label: 'Secretos', hint: 'Curiosidades y teorías' },
  { href: '/comunidad', label: 'Comunidad', hint: 'Descubrimientos y debate' },
];
