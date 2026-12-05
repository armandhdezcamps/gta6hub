'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="wrap section" style={{ maxWidth: 760 }}>
      <div className="stack" style={{ ['--stack' as string]: '1.25rem' }}>
        <p className="t-kicker">Algo ha fallado</p>
        <h1 className="t-h1">No hemos podido cargar esta página.</h1>
        <p className="t-lead">
          Es un error nuestro, no tuyo. Puedes intentarlo de nuevo; si persiste, vuelve en unos minutos.
          {error.digest && <span className="t-meta" style={{ display: 'block', marginTop: 8 }}>Referencia: {error.digest}</span>}
        </p>
        <div className="cluster">
          <button type="button" className="btn btn--primary" onClick={reset}>
            Reintentar
          </button>
          <Link href="/" className="btn">
            Ir a la portada
          </Link>
        </div>
      </div>
    </section>
  );
}
