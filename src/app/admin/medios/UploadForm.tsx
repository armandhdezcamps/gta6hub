'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { useToast } from '@/components/providers/Toaster';
import styles from '../admin.module.css';

export function UploadForm() {
  const ref = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/media', { method: 'POST', body: new FormData(e.currentTarget) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Error al subir la imagen.');
      ref.current?.reset();
      toast('Imagen subida.');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form ref={ref} onSubmit={submit} className="stack" style={{ maxWidth: 760 }}>
      <label className="field">
        <span className="field__label">Imagen (JPG, PNG, WebP o AVIF · máx. 8 MB)</span>
        <input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/avif" required className="input" />
      </label>
      <div className={styles.split}>
        <label className="field">
          <span className="field__label">Texto alternativo</span>
          <input name="alt" className="input" required minLength={5} maxLength={300} placeholder="Qué se ve en la imagen" />
        </label>
        <label className="field">
          <span className="field__label">Crédito</span>
          <input name="credit" className="input" required maxLength={200} placeholder="Autor o titular" />
        </label>
        <label className="field">
          <span className="field__label">Licencia o permiso</span>
          <input name="license" className="input" required maxLength={200} placeholder="Ej.: CC BY 4.0, captura propia, permiso escrito" />
        </label>
        <label className="field">
          <span className="field__label">URL de origen (opcional)</span>
          <input name="sourceUrl" className="input" type="url" maxLength={500} placeholder="https://…" />
        </label>
      </div>
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? 'Subiendo…' : 'Subir imagen'}
        </button>
      </div>
    </form>
  );
}
