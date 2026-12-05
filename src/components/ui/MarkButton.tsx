'use client';

import { useMarks } from '@/components/providers/MarksProvider';
import type { MarkKind } from '@/lib/types';
import { Icon, type IconName } from './Icon';

const META: Record<MarkKind, { on: string; off: string; icon: IconName }> = {
  favorite: { on: 'En favoritos', off: 'Añadir a favoritos', icon: 'bookmark' },
  visited: { on: 'Visitado', off: 'Marcar como visitado', icon: 'flag' },
  collected: { on: 'Recogido', off: 'Marcar como recogido', icon: 'check' },
  completed: { on: 'Completada', off: 'Marcar como completada', icon: 'check' },
};

export function MarkButton({
  entryId,
  kind,
  size = 'md',
  iconOnly = false,
}: {
  entryId: number;
  kind: MarkKind;
  size?: 'sm' | 'md';
  iconOnly?: boolean;
}) {
  const { has, toggle, ready } = useMarks();
  const active = ready && has(entryId, kind);
  const meta = META[kind];
  return (
    <button
      type="button"
      className={`btn ${size === 'sm' ? 'btn--sm' : ''} ${active ? 'is-active' : ''}`}
      aria-pressed={active}
      aria-label={iconOnly ? (active ? meta.on : meta.off) : undefined}
      title={iconOnly ? (active ? meta.on : meta.off) : undefined}
      onClick={() => toggle(entryId, kind)}
      disabled={!ready}
    >
      <Icon name={meta.icon} size={16} style={active ? { color: 'var(--accent)' } : undefined} />
      {!iconOnly && <span>{active ? meta.on : meta.off}</span>}
    </button>
  );
}
