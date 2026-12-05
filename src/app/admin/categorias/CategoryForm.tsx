'use client';

import { useActionState, useEffect } from 'react';
import { saveCategoryAction } from '@/app/actions/admin';
import type { FormState } from '@/app/actions/auth';
import { useToast } from '@/components/providers/Toaster';
import type { Category, EntryType } from '@/lib/types';

export function CategoryForm({ type, category }: { type: EntryType; category?: Category }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCategoryAction, {});
  const toast = useToast();
  useEffect(() => {
    if (state.ok) toast(category ? 'Categoría actualizada.' : 'Categoría creada.');
    if (state.error) toast(state.error, 'error');
  }, [state, toast, category]);
  return (
    <form action={action} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      <input type="hidden" name="type" value={type} />
      {category && <input type="hidden" name="id" value={category.id} />}
      {category && <input type="hidden" name="slug" value={category.slug} />}
      <input
        name="name"
        className="input"
        defaultValue={category?.name}
        placeholder={category ? undefined : 'Nueva categoría'}
        aria-label="Nombre de la categoría"
        style={{ maxWidth: 240, minHeight: 36 }}
        required
      />
      <input
        name="description"
        className="input"
        defaultValue={category?.description}
        placeholder="Descripción"
        aria-label="Descripción"
        style={{ maxWidth: 380, minHeight: 36 }}
      />
      <button type="submit" className="btn btn--sm" disabled={pending}>
        {category ? 'Guardar' : 'Añadir'}
      </button>
    </form>
  );
}
