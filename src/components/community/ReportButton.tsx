'use client';

import { useActionState, useEffect, useRef } from 'react';
import { reportAction } from '@/app/actions/community';
import type { FormState } from '@/app/actions/auth';
import { REPORT_REASONS } from '@/lib/taxonomy';
import { useToast } from '@/components/providers/Toaster';
import styles from './Comments.module.css';

export function ReportButton({ targetType, targetId }: { targetType: 'post' | 'comment'; targetId: number }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(reportAction, {});
  const toast = useToast();

  useEffect(() => {
    if (state.ok) {
      dialogRef.current?.close();
      toast(state.values?.note ?? 'Denuncia enviada.', 'info');
    }
  }, [state, toast]);

  return (
    <>
      <button type="button" className={styles.action} onClick={() => dialogRef.current?.showModal()}>
        Denunciar
      </button>
      <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={`report-${targetType}-${targetId}`}>
        <form action={action} className={styles.dialogBody}>
          <input type="hidden" name="targetType" value={targetType} />
          <input type="hidden" name="targetId" value={targetId} />
          <p id={`report-${targetType}-${targetId}`} className="t-h3">
            Denunciar {targetType === 'post' ? 'publicación' : 'comentario'}
          </p>
          <p className="t-small t-muted">
            Moderación revisa cada denuncia. A partir de tres denuncias distintas, el contenido se oculta automáticamente hasta su revisión.
          </p>
          <fieldset className={styles.reasons}>
            <legend className="field__label">Motivo</legend>
            {Object.entries(REPORT_REASONS).map(([value, label], i) => (
              <label key={value} className="check">
                <input type="radio" name="reason" value={value} defaultChecked={i === 0} />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="field">
            <span className="field__label">Detalles (opcional)</span>
            <textarea name="details" className="textarea" rows={3} maxLength={500} />
          </label>
          {state.error && <p className="field__error">{state.error}</p>}
          <div className="cluster">
            <button type="submit" className="btn btn--primary btn--sm" disabled={pending}>
              {pending ? 'Enviando…' : 'Enviar denuncia'}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => dialogRef.current?.close()}>
              Cancelar
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
