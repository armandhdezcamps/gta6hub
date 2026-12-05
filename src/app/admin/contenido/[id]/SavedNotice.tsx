'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useToast } from '@/components/providers/Toaster';

export function SavedNotice() {
  const params = useSearchParams();
  const toast = useToast();
  const shown = useRef(false);
  useEffect(() => {
    if (params.get('guardado') === '1' && !shown.current) {
      shown.current = true;
      toast('Entrada creada.');
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [params, toast]);
  return null;
}
