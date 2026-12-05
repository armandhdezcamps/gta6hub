'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useToast } from '@/components/providers/Toaster';

/** Confirma la publicación recién creada y limpia el parámetro de la URL. */
export function PublishedNotice() {
  const params = useSearchParams();
  const toast = useToast();
  const shown = useRef(false);
  useEffect(() => {
    if (params.get('publicado') === '1' && !shown.current) {
      shown.current = true;
      toast('Publicación creada. Gracias por aportar.');
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [params, toast]);
  return null;
}
