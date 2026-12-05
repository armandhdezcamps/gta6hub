'use client';

import { useToast } from '@/components/providers/Toaster';
import { Icon } from '@/components/ui/Icon';
import { MAX_COMPARE, useCompare } from './compare-store';

export function CompareToggle({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const { has, toggle } = useCompare();
  const toast = useToast();
  const active = has(slug);
  return (
    <button
      type="button"
      className={`btn btn--sm ${active ? 'is-active' : ''}`}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!toggle(slug)) toast(`Puedes comparar hasta ${MAX_COMPARE} vehículos a la vez.`, 'info');
      }}
    >
      <Icon name={active ? 'check' : 'compare'} size={15} />
      {!compact && <span>{active ? 'En el comparador' : 'Comparar'}</span>}
    </button>
  );
}
